import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import {
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ProductCategory,
  ProductSpec,
  SimulatedEmail,
  TelemetryEvent,
  User,
} from './types';
import { buildOrderConfirmationHtml, buildOrderStatusHtml, buildWelcomeEmailHtml } from './mailer';

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'casa-bordon-data')
  : path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'casa-bordon.sqlite');

declare global {
  // eslint-disable-next-line no-var
  var __casaBordonDb: DatabaseSync | undefined;
}

export function hashPassword(password: string, salt = 'casa-bordon-salt-2026'): string {
  return crypto.scryptSync(password, salt, 32).toString('hex');
}

function getDb(): DatabaseSync {
  if (global.__casaBordonDb) {
    return global.__casaBordonDb;
  }

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      sku TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      category TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      stock INTEGER NOT NULL,
      lot_code TEXT NOT NULL,
      origin TEXT NOT NULL,
      short_desc TEXT NOT NULL,
      description TEXT NOT NULL,
      image_url TEXT NOT NULL,
      image_alt TEXT NOT NULL,
      photo_credit_name TEXT NOT NULL,
      photo_credit_url TEXT NOT NULL,
      photo_license TEXT NOT NULL,
      specs_json TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      user_id INTEGER,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      shipping_address TEXT NOT NULL,
      shipping_city TEXT NOT NULL,
      shipping_notes TEXT NOT NULL DEFAULT '',
      shipping_method TEXT NOT NULL,
      subtotal_cents INTEGER NOT NULL,
      discount_cents INTEGER NOT NULL DEFAULT 0,
      shipping_cents INTEGER NOT NULL DEFAULT 0,
      total_cents INTEGER NOT NULL,
      coupon_code TEXT,
      payment_brand TEXT NOT NULL,
      payment_last4 TEXT NOT NULL,
      payment_ref TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pagado',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      product_slug TEXT NOT NULL,
      product_name TEXT NOT NULL,
      product_image TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price_cents INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS emails (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipient_email TEXT NOT NULL,
      recipient_name TEXT NOT NULL,
      subject TEXT NOT NULL,
      category TEXT NOT NULL,
      related_order_number TEXT,
      body_html TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS telemetry_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      level TEXT NOT NULL DEFAULT 'info',
      service TEXT NOT NULL,
      summary TEXT NOT NULL,
      metadata_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL
    );
  `);

  seedDatabaseIfNeeded(db);
  global.__casaBordonDb = db;
  return db;
}

function seedDatabaseIfNeeded(db: DatabaseSync) {
  const countRow = db.prepare('SELECT COUNT(*) as total FROM products').get() as { total: number };
  if (countRow.total > 0) {
    return;
  }

  const now = new Date().toISOString();

  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, created_at)
    VALUES (?, ?, ?, ?, ?)
  `);

  insertUser.run('Mateo Salgado (Taller)', 'admin@ejemplo.org', hashPassword('admin123'), 'admin', now);
  const customerRes = insertUser.run(
    'Elena Vega',
    'cliente@ejemplo.org',
    hashPassword('cliente123'),
    'customer',
    now
  );
  const demoCustomerId = Number(customerRes.lastInsertRowid);

  const initialProducts: Array<{
    slug: string;
    sku: string;
    name: string;
    brand: string;
    category: string;
    priceCents: number;
    stock: number;
    lotCode: string;
    origin: string;
    shortDesc: string;
    description: string;
    imageUrl: string;
    imageAlt: string;
    photoCreditName: string;
    photoCreditUrl: string;
    photoLicense: string;
    specs: ProductSpec[];
    featured: number;
  }> = [
    {
      slug: 'guitarra-concierto-bordon-no4',
      sku: 'CB-CUE-01',
      name: 'Guitarra Clásica Bordón No. 4',
      brand: 'Taller Bordón',
      category: 'cuerdas',
      priceCents: 148000,
      stock: 4,
      lotCode: '01 / 04',
      origin: 'Paracho y Ciudad de México',
      shortDesc: 'Tapa maciza de cedro rojo con varetaje en abanico y cejuela de hueso tallado.',
      description:
        'Construida para grabación cercana y recital de cámara. Cada guitarra reposa cuarenta días en sala con humedad controlada antes de nivelar trastes y ajustar la altura en el traste doce.',
      imageUrl: '/images/catalog/man-playing-an-acoustic-brazilian-guitar-violao-on-marco-zer-1920.jpg',
      imageAlt: 'Mano pulsando las cuerdas de una guitarra clásica acústica de concierto',
      photoCreditName: 'Wilfredor',
      photoCreditUrl: 'https://commons.wikimedia.org/wiki/File:Man_playing_an_acoustic_brazilian_guitar_(Viol%C3%A3o)_on_Marco_Zero_Square,_Refice,_Pernambuco,_Brazil.jpg',
      photoLicense: 'CC0',
      specs: [
        { label: 'Tapa armónica', value: 'Cedro rojo canadiense macizo' },
        { label: 'Aros y fondo', value: 'Palosanto de India laminado doble' },
        { label: 'Tiro de cuerda', value: '650 mm con cejuela de 52 mm' },
        { label: 'Acabado', value: 'Goma laca aplicada a muñequilla' },
        { label: 'Estuche incluido', value: 'Estuche rígido térmico con higrómetro' },
      ],
      featured: 1,
    },
    {
      slug: 'guitarra-parlour-abeto-alpino',
      sku: 'CB-CUE-02',
      name: 'Guitarra Acústica Parlour Serie 19',
      brand: 'Casa Bordón',
      category: 'cuerdas',
      priceCents: 119000,
      stock: 6,
      lotCode: '02 / 06',
      origin: 'Ensenada',
      shortDesc: 'Caja compacta de unión en traste doce con medios definidos para microfonía estéreo.',
      description:
        'El cuerpo Parlour evita la bola de graves frente al micrófono de condensador y entrega una articulación inmediata al tocar con dedos o púa ligera.',
      imageUrl: '/images/catalog/brac-and-celo-on-the-sofa-2019-04-20-16-48-01-by-marko-miliv-1920.jpg',
      imageAlt: 'Instrumentos acústicos de cuerda de madera cálida junto a una ventana',
      photoCreditName: 'Marko Milivojevic',
      photoCreditUrl: 'https://commons.wikimedia.org/wiki/File:Bra%C4%8D_and_%C4%8Celo_on_the_sofa_(2019-04-20_16.48.01_by_Marko_Milivojevic_@PIXNIO_2592510).jpg',
      photoLicense: 'CC0',
      specs: [
        { label: 'Tapa armónica', value: 'Abeto Sitka seleccionado grado AA' },
        { label: 'Mástil', value: 'Caoba hondureña perfil en C suave' },
        { label: 'Escala', value: '632 mm, 19 trastes de níquel' },
        { label: 'Encordado de banco', value: 'Bronce fosforado calibre .012 a .053' },
      ],
      featured: 1,
    },
    {
      slug: 'violin-taller-abeto-arce-4-4',
      sku: 'CB-CUE-03',
      name: 'Violín de Estudio Cremona 4/4',
      brand: 'Atelier Altiplano',
      category: 'cuerdas',
      priceCents: 165000,
      stock: 3,
      lotCode: '03 / 03',
      origin: 'Querétaro',
      shortDesc: 'Tapa de abeto tallada a gubia y fondo flameado de arce europeo con barniz al aceite.',
      description:
        'Entregado con puente Aubert tallado a medida en nuestro banco, alma ajustada para respuesta pareja en las cuatro cuerdas y estuche oblongo.',
      imageUrl: '/images/catalog/a-luthier-at-work-on-a-violin-02-1920.jpg',
      imageAlt: 'Manos de luthier tallando la tapa de madera de un violín en el banco de trabajo',
      photoCreditName: 'Kritzolina',
      photoCreditUrl: 'https://commons.wikimedia.org/wiki/File:A_luthier_at_work_on_a_violin_02.jpg',
      photoLicense: 'CC BY-SA 4.0',
      specs: [
        { label: 'Tamaño', value: '4/4 completo, longitud de cuerpo 356 mm' },
        { label: 'Diapasón y clavijas', value: 'Ébano africano rectificado' },
        { label: 'Cuerdas instaladas', value: 'Núcleo sintético tensión media' },
        { label: 'Arco incluido', value: 'Madera de pernambuco con nuez de ébano' },
      ],
      featured: 1,
    },
    {
      slug: 'microfono-condensador-estudio-ld87',
      sku: 'CB-EST-01',
      name: 'Micrófono Condensador Gran Diafragma LD-87',
      brand: 'Klangwerk',
      category: 'estudio',
      priceCents: 215000,
      stock: 5,
      lotCode: '04 / 05',
      origin: 'Berlín',
      shortDesc: 'Cápsula doble bañada en oro con tres patrones polares y suspensión elástica dedicada.',
      description:
        'Referencia absoluta para voces principales, guitarra acústica y toma ambiental de sala. Incluye medición individual de curva de respuesta realizada antes del envío.',
      imageUrl: '/images/catalog/neumann-u87-condenser-microphone-studio-a-in-your-ear-studio-1920.jpg',
      imageAlt: 'Micrófono de condensador plateado montado en suspensión elástica de estudio',
      photoCreditName: 'Will Fisher',
      photoCreditUrl: 'https://commons.wikimedia.org/wiki/File:Neumann_U87_Condenser_Microphone_-_Studio_A,_In_Your_Ear_Studios.jpg',
      photoLicense: 'CC BY-SA 2.0',
      specs: [
        { label: 'Patrones polares', value: 'Cardioide, omnidireccional y figura en 8' },
        { label: 'Respuesta en frecuencia', value: '20 Hz a 20 kHz' },
        { label: 'Ruido propio equivalente', value: '12 dBA (modo cardioide)' },
        { label: 'Atenuador y filtro', value: '-10 dB y corte de graves a 80 Hz' },
      ],
      featured: 1,
    },
    {
      slug: 'microfono-dinamico-vocal-md7',
      sku: 'CB-EST-02',
      name: 'Micrófono Dinámico de Estudio MD-7',
      brand: 'Broadcast Lab',
      category: 'estudio',
      priceCents: 44900,
      stock: 9,
      lotCode: '05 / 09',
      origin: 'Chicago',
      shortDesc: 'Cápsula dinámica cardioide con aislamiento neumático interno y rechazo electromagnético.',
      description:
        'Ideal para cabinas sin tratamiento acústico profundo, voces de rock, metales y amplificadores de guitarra a alto volumen sin aspereza en agudos.',
      imageUrl: '/images/catalog/shure-sm7-1920.jpg',
      imageAlt: 'Micrófono dinámico sobre pedestal frente a paneles acústicos de estudio',
      photoCreditName: 'The Midnite Wolf',
      photoCreditUrl: 'https://commons.wikimedia.org/wiki/File:Shure_SM7.jpg',
      photoLicense: 'CC0',
      specs: [
        { label: ' Cápsula', value: 'Dinámica de bobina móvil cardioide' },
        { label: 'Impedancia nominal', value: '150 ohmios balanceados por XLR' },
        { label: 'Controles traseros', value: 'Filtro paso alto y realce de presencia' },
        { label: 'Montura', value: 'Horquilla integrada para pedestal de 5/8' },
      ],
      featured: 1,
    },
    {
      slug: 'consola-sumador-analogico-16ch',
      sku: 'CB-EST-03',
      name: 'Consola Analógica de Sala 16 Canales',
      brand: 'ADT Audio',
      category: 'estudio',
      priceCents: 389000,
      stock: 2,
      lotCode: '06 / 02',
      origin: 'Hamburgo',
      shortDesc: 'Dieciséis previos discretos clase A con ecualizador musical de cuatro bandas por canal.',
      description:
        'Construcción modular con transformadores de salida balanceados y faders suaves de 100 mm. Revisada canal por canal con generador de tonos en nuestro laboratorio.',
      imageUrl: '/images/catalog/adt-mixing-console-1920.jpg',
      imageAlt: 'Controles y perillas de ecualización en una consola analógica de grabación',
      photoCreditName: 'Prof. Pod',
      photoCreditUrl: 'https://commons.wikimedia.org/wiki/File:ADT_Mixing_Console.jpg',
      photoLicense: 'CC BY-SA 4.0',
      specs: [
        { label: 'Canales de entrada', value: '16 previos de micrófono y línea clase A' },
        { label: 'Buses de mezcla', value: '4 subgrupos estéreo más bus maestro con inserto' },
        { label: 'Rango dinámico', value: '118 dB con fuente lineal externa incluida' },
        { label: 'Garantía de banco', value: 'Dos años en módulos y fuente' },
      ],
      featured: 1,
    },
    {
      slug: 'guitarra-electrica-aliso-taller',
      sku: 'CB-ESC-01',
      name: 'Guitarra Eléctrica Sólida Aliso Serie S',
      brand: 'Casa Bordón',
      category: 'escenario',
      priceCents: 134000,
      stock: 5,
      lotCode: '07 / 05',
      origin: 'Guadalajara',
      shortDesc: 'Cuerpo de aliso de dos piezas con pastillas bobinadas a mano y cavidades apantalladas.',
      description:
        'Equipada con trastes de acero inoxidable pulidos a espejo, cejuela lubricada y apantallado completo en cobre para eliminar zumbidos bajo luces de escenario.',
      imageUrl: '/images/catalog/kenlon-on-the-sofa-1920.jpg',
      imageAlt: 'Músico tocando guitarra eléctrica de cuerpo sólido junto a luz natural',
      photoCreditName: 'Kenlonofficial',
      photoCreditUrl: 'https://commons.wikimedia.org/wiki/File:Kenlon_on_the_sofa.jpg',
      photoLicense: 'CC BY-SA 4.0',
      specs: [
        { label: 'Cuerpo', value: 'Aliso ligero en laca nitrocelulósica fina' },
        { label: 'Mástil y radio', value: 'Arce tostado, radio compuesto 9.5 a 12 pulgadas' },
        { label: 'Electrónica', value: ' Juego Alnico V bobinado en taller, selector de 5 pasos' },
        { label: 'Funda', value: 'Funda semirrígida acolchada de gira' },
      ],
      featured: 1,
    },
    {
      slug: 'piano-acustico-estudio-pedalera-laton',
      sku: 'CB-ESC-02',
      name: 'Piano de Cuarto de Cola Serie Estudio',
      brand: 'Klavierhaus',
      category: 'escenario',
      priceCents: 845000,
      stock: 1,
      lotCode: '08 / 01',
      origin: 'Viena',
      shortDesc: 'Tabla armónica de abeto europeo con máquina de repetición rápida y tres pedales en latón.',
      description:
        'Regulado y entonado en sala antes de su traslado especializado. Incluye primera afinación en domicilio dentro de los treinta días posteriores a la aclimatación.',
      imageUrl: '/images/catalog/steinway-grand-piano-pedals-1920.jpg',
      imageAlt: 'Tres pedales de latón pulido bajo un piano de cola lacado en negro',
      photoCreditName: 'Fanoftheworld',
      photoCreditUrl: 'https://commons.wikimedia.org/wiki/File:Steinway_grand_piano_-_pedals.jpg',
      photoLicense: 'CC0',
      specs: [
        { label: 'Longitud', value: '170 cm, 88 teclas con recubrimiento mineral' },
        { label: 'Pedalera', value: 'Una corda, sostenuto real y resonancia en latón macizo' },
        { label: 'Macillos', value: 'Fieltro alemán prensado en frío' },
        { label: 'Entrega', value: 'Transporte especializado de planta baja incluido' },
      ],
      featured: 1,
    },
    {
      slug: 'bateria-acustica-arce-5-cascos',
      sku: 'CB-ESC-03',
      name: 'Batería Acústica de Arce 5 Cascos',
      brand: 'Nordic Drum Co.',
      category: 'escenario',
      priceCents: 198000,
      stock: 3,
      lotCode: '09 / 03',
      origin: 'Estocolmo',
      shortDesc: 'Cascos de seis capas de arce norteamericano con bordes a 45 grados y aros fundidos.',
      description:
        'Afinación amplia que responde igual de bien con parches rugosos para jazz acústico que con microfonía cercana en directo. Incluye soportes de tom con aislamiento.',
      imageUrl: '/images/catalog/rob-bourdon-hq-1920.jpg',
      imageAlt: 'Batería acústica montada en escenario bajo iluminación cálida',
      photoCreditName: 'Rickard Laurin',
      photoCreditUrl: 'https://commons.wikimedia.org/wiki/File:Rob_Bourdon_HQ.jpg',
      photoLicense: 'CC BY-SA 3.0',
      specs: [
        { label: 'Configuración', value: 'Bombo 22", toms 10" y 12", tom de piso 16", tarola 14"' },
        { label: 'Madera', value: '100% arce norteamericano de 5.4 mm' },
        { label: 'Herrajes', value: 'Aros die-cast cromados con suspensión flotante' },
        { label: 'Parches instalados', value: 'Juego rugoso de una capa afinado en banco' },
      ],
      featured: 1,
    },
  ];

  const insertProduct = db.prepare(`
    INSERT INTO products (
      slug, sku, name, brand, category, price_cents, stock, lot_code, origin,
      short_desc, description, image_url, image_alt,
      photo_credit_name, photo_credit_url, photo_license, specs_json, featured, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const p of initialProducts) {
    insertProduct.run(
      p.slug,
      p.sku,
      p.name,
      p.brand,
      p.category,
      p.priceCents,
      p.stock,
      p.lotCode,
      p.origin,
      p.shortDesc,
      p.description,
      p.imageUrl,
      p.imageAlt,
      p.photoCreditName,
      p.photoCreditUrl,
      p.photoLicense,
      JSON.stringify(p.specs),
      p.featured,
      now
    );
  }

  // Seed one sample completed order + transactional email so inbox & admin have realistic initial history
  const sampleOrderRes = db
    .prepare(`
      INSERT INTO orders (
        order_number, user_id, customer_name, customer_email,
        shipping_address, shipping_city, shipping_notes, shipping_method,
        subtotal_cents, discount_cents, shipping_cents, total_cents,
        coupon_code, payment_brand, payment_last4, payment_ref, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      'CB-2026-1042',
      demoCustomerId,
      'Elena Vega',
      'cliente@ejemplo.org',
      'Av. Álvaro Obregón 184, Col. Roma Norte',
      'Ciudad de México',
      'Entregar en recepción del estudio B',
      'asegurado',
      148000,
      0,
      0,
      148000,
      null,
      'Visa',
      '4242',
      'ch_sim_98f2a1',
      'calibracion',
      now
    );

  const sampleOrderId = Number(sampleOrderRes.lastInsertRowid);
  db.prepare(`
    INSERT INTO order_items (
      order_id, product_id, product_slug, product_name, product_image, quantity, unit_price_cents
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    sampleOrderId,
    1,
    'guitarra-concierto-bordon-no4',
    'Guitarra Clásica Bordón No. 4',
    '/images/catalog/man-playing-an-acoustic-brazilian-guitar-violao-on-marco-zer-1920.jpg',
    1,
    148000
  );

  const seededOrder: Order = {
    id: sampleOrderId,
    orderNumber: 'CB-2026-1042',
    userId: demoCustomerId,
    customerName: 'Elena Vega',
    customerEmail: 'cliente@ejemplo.org',
    shippingAddress: 'Av. Álvaro Obregón 184, Col. Roma Norte',
    shippingCity: 'Ciudad de México',
    shippingNotes: 'Entregar en recepción del estudio B',
    shippingMethod: 'asegurado',
    subtotalCents: 148000,
    discountCents: 0,
    shippingCents: 0,
    totalCents: 148000,
    couponCode: null,
    paymentBrand: 'Visa',
    paymentLast4: '4242',
    paymentRef: 'ch_sim_98f2a1',
    status: 'calibracion',
    createdAt: now,
    items: [
      {
        id: 1,
        orderId: sampleOrderId,
        productId: 1,
        productSlug: 'guitarra-concierto-bordon-no4',
        productName: 'Guitarra Clásica Bordón No. 4',
        productImage: '/images/catalog/man-playing-an-acoustic-brazilian-guitar-violao-on-marco-zer-1920.jpg',
        quantity: 1,
        unitPriceCents: 148000,
      },
    ],
  };

  db.prepare(`
    INSERT INTO emails (recipient_email, recipient_name, subject, category, related_order_number, body_html, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    'cliente@ejemplo.org',
    'Elena Vega',
    'Orden CB-2026-1042 recibida en taller',
    'confirmacion_compra',
    'CB-2026-1042',
    buildOrderConfirmationHtml(seededOrder),
    now
  );

  const insertEvent = db.prepare(`
    INSERT INTO telemetry_events (event_type, level, service, summary, metadata_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertEvent.run(
    'db_seed_ready',
    'info',
    'supabase-sql',
    'Base SQLite inicializada con 9 instrumentos, cuentas demo y orden inicial.',
    JSON.stringify({ tables: 6, products: 9 }),
    now
  );
  insertEvent.run(
    'payment_captured',
    'info',
    'stripe-pay',
    'Cargo simulado ch_sim_98f2a1 aprobado para orden CB-2026-1042.',
    JSON.stringify({ amountCents: 148000, last4: '4242' }),
    now
  );
  insertEvent.run(
    'email_dispatched',
    'info',
    'resend-mail',
    'Recibo transaccional enviado a cliente@ejemplo.org.',
    JSON.stringify({ orderNumber: 'CB-2026-1042' }),
    now
  );
}

function mapProductRow(row: Record<string, unknown>): Product {
  let specs: ProductSpec[] = [];
  try {
    specs = JSON.parse(String(row.specs_json || '[]'));
  } catch {
    specs = [];
  }

  return {
    id: Number(row.id),
    slug: String(row.slug),
    sku: String(row.sku),
    name: String(row.name),
    brand: String(row.brand),
    category: String(row.category) as ProductCategory,
    priceCents: Number(row.price_cents),
    stock: Number(row.stock),
    lotCode: String(row.lot_code),
    origin: String(row.origin),
    shortDesc: String(row.short_desc),
    description: String(row.description),
    imageUrl: String(row.image_url),
    imageAlt: String(row.image_alt),
    photoCreditName: String(row.photo_credit_name),
    photoCreditUrl: String(row.photo_credit_url),
    photoLicense: String(row.photo_license),
    specs,
    featured: Boolean(row.featured),
    createdAt: String(row.created_at),
  };
}

export function listProducts(filters?: { category?: string; search?: string }): Product[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: Array<string | number> = [];

  if (filters?.category && filters.category !== 'todas') {
    clauses.push('category = ?');
    params.push(filters.category);
  }
  if (filters?.search && filters.search.trim()) {
    clauses.push('(LOWER(name) LIKE ? OR LOWER(brand) LIKE ? OR LOWER(short_desc) LIKE ?)');
    const q = `%${filters.search.trim().toLowerCase()}%`;
    params.push(q, q, q);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db
    .prepare(`SELECT * FROM products ${whereSql} ORDER BY id ASC`)
    .all(...params) as Array<Record<string, unknown>>;

  return rows.map(mapProductRow);
}

export function getProductBySlug(slug: string): Product | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM products WHERE slug = ?').get(slug) as
    | Record<string, unknown>
    | undefined;
  return row ? mapProductRow(row) : null;
}

export function getProductById(id: number): Product | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? mapProductRow(row) : null;
}

export function createProduct(input: {
  name: string;
  brand: string;
  category: string;
  priceCents: number;
  stock: number;
  origin: string;
  shortDesc: string;
  description: string;
  imageUrl: string;
  specs: ProductSpec[];
}): Product {
  const db = getDb();
  const now = new Date().toISOString();
  const baseSlug = input.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const suffix = Math.floor(100 + Math.random() * 900);
  const slug = `${baseSlug}-${suffix}`;
  const sku = `CB-NEW-${suffix}`;
  const lotCode = `Lote / ${String(input.stock).padStart(2, '0')}`;

  const res = db
    .prepare(`
      INSERT INTO products (
        slug, sku, name, brand, category, price_cents, stock, lot_code, origin,
        short_desc, description, image_url, image_alt,
        photo_credit_name, photo_credit_url, photo_license, specs_json, featured, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      slug,
      sku,
      input.name,
      input.brand,
      input.category,
      input.priceCents,
      input.stock,
      lotCode,
      input.origin,
      input.shortDesc,
      input.description,
      input.imageUrl,
      input.name,
      'Archivo del taller',
      '#',
      'Propia',
      JSON.stringify(input.specs),
      1,
      now
    );

  logTelemetry(
    'product_created',
    'info',
    'supabase-sql',
    `Nuevo instrumento registrado: ${input.name} (${sku})`,
    { slug, priceCents: input.priceCents, stock: input.stock }
  );

  return getProductById(Number(res.lastInsertRowid))!;
}

export function updateProductStockAndPrice(
  productId: number,
  updates: { stock?: number; priceCents?: number }
): Product | null {
  const db = getDb();
  const current = getProductById(productId);
  if (!current) return null;

  const nextStock = updates.stock !== undefined ? Math.max(0, updates.stock) : current.stock;
  const nextPrice = updates.priceCents !== undefined ? Math.max(100, updates.priceCents) : current.priceCents;

  db.prepare('UPDATE products SET stock = ?, price_cents = ? WHERE id = ?').run(
    nextStock,
    nextPrice,
    productId
  );

  logTelemetry(
    'inventory_adjusted',
    'info',
    'supabase-sql',
    `Inventario actualizado para ${current.name}: stock ${nextStock}`,
    { productId, nextStock, nextPrice }
  );

  return getProductById(productId);
}

export function findUserByEmail(email: string): (User & { passwordHash: string }) | null {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)')
    .get(email.trim()) as Record<string, unknown> | undefined;

  if (!row) return null;
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    role: String(row.role) as 'customer' | 'admin',
    passwordHash: String(row.password_hash),
    createdAt: String(row.created_at),
  };
}

export function findUserById(id: number): User | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!row) return null;
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    role: String(row.role) as 'customer' | 'admin',
    createdAt: String(row.created_at),
  };
}

export function registerUser(name: string, email: string, password: string): User {
  const db = getDb();
  const now = new Date().toISOString();
  const cleanEmail = email.trim().toLowerCase();
  const res = db
    .prepare('INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(name.trim(), cleanEmail, hashPassword(password), 'customer', now);

  const userId = Number(res.lastInsertRowid);

  db.prepare(`
    INSERT INTO emails (recipient_email, recipient_name, subject, category, related_order_number, body_html, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    cleanEmail,
    name.trim(),
    'Bienvenido al registro de Casa Bordón',
    'bienvenida',
    null,
    buildWelcomeEmailHtml(name.trim(), cleanEmail),
    now
  );

  logTelemetry('user_registered', 'info', 'clerk-auth', `Nuevo cliente registrado: ${cleanEmail}`, {
    userId,
  });

  logTelemetry('email_dispatched', 'info', 'resend-mail', `Correo de bienvenida enviado a ${cleanEmail}`, {
    category: 'bienvenida',
  });

  return findUserById(userId)!;
}

function hydrateOrders(rows: Array<Record<string, unknown>>): Order[] {
  const db = getDb();
  const itemStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC');

  return rows.map((row) => {
    const orderId = Number(row.id);
    const itemRows = itemStmt.all(orderId) as Array<Record<string, unknown>>;
    const items: OrderItem[] = itemRows.map((ir) => ({
      id: Number(ir.id),
      orderId,
      productId: Number(ir.product_id),
      productSlug: String(ir.product_slug),
      productName: String(ir.product_name),
      productImage: String(ir.product_image),
      quantity: Number(ir.quantity),
      unitPriceCents: Number(ir.unit_price_cents),
    }));

    return {
      id: orderId,
      orderNumber: String(row.order_number),
      userId: row.user_id !== null ? Number(row.user_id) : null,
      customerName: String(row.customer_name),
      customerEmail: String(row.customer_email),
      shippingAddress: String(row.shipping_address),
      shippingCity: String(row.shipping_city),
      shippingNotes: String(row.shipping_notes || ''),
      shippingMethod: String(row.shipping_method) as 'asegurado' | 'express',
      subtotalCents: Number(row.subtotal_cents),
      discountCents: Number(row.discount_cents),
      shippingCents: Number(row.shipping_cents),
      totalCents: Number(row.total_cents),
      couponCode: row.coupon_code ? String(row.coupon_code) : null,
      paymentBrand: String(row.payment_brand),
      paymentLast4: String(row.payment_last4),
      paymentRef: String(row.payment_ref),
      status: String(row.status) as OrderStatus,
      createdAt: String(row.created_at),
      items,
    };
  });
}

export function listOrdersForUser(userId: number, email: string): Order[] {
  const db = getDb();
  const rows = db
    .prepare(
      'SELECT * FROM orders WHERE user_id = ? OR LOWER(customer_email) = LOWER(?) ORDER BY id DESC'
    )
    .all(userId, email) as Array<Record<string, unknown>>;
  return hydrateOrders(rows);
}

export function listAllOrders(): Order[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM orders ORDER BY id DESC').all() as Array<
    Record<string, unknown>
  >;
  return hydrateOrders(rows);
}

export function getOrderByNumber(orderNumber: string): Order | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber) as
    | Record<string, unknown>
    | undefined;
  if (!row) return null;
  return hydrateOrders([row])[0];
}

export function createSimulatedOrder(input: {
  userId: number | null;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  shippingCity: string;
  shippingNotes: string;
  shippingMethod: 'asegurado' | 'express';
  couponCode?: string;
  cardNumber: string;
  items: Array<{ productId: number; quantity: number }>;
}): { ok: true; order: Order } | { ok: false; error: string } {
  const db = getDb();
  const digits = input.cardNumber.replace(/\D/g, '');

  if (digits.length < 12) {
    return { ok: false, error: 'Ingresa los 16 dígitos de una tarjeta de prueba válida.' };
  }

  // Simulate declined card ending in 9995 or 0002
  if (digits.endsWith('9995') || digits.endsWith('0002')) {
    logTelemetry(
      'payment_declined',
      'warn',
      'stripe-pay',
      `Tarjeta rechazada (terminación ${digits.slice(-4)}) para ${input.customerEmail}`,
      { email: input.customerEmail, last4: digits.slice(-4) }
    );
    return {
      ok: false,
      error:
        'El banco emisor rechazó el cargo simulado por fondos insuficientes. Prueba con la tarjeta aprobada 4242 4242 4242 4242.',
    };
  }

  if (!input.items.length) {
    return { ok: false, error: 'Tu bolsa está vacía.' };
  }

  db.exec('BEGIN IMMEDIATE TRANSACTION');
  try {
    let subtotalCents = 0;
    const resolvedItems: Array<{ product: Product; quantity: number }> = [];

    for (const reqItem of input.items) {
      const product = getProductById(reqItem.productId);
      if (!product) {
        throw new Error('Uno de los instrumentos seleccionados ya no existe en catálogo.');
      }
      const qty = Math.max(1, Math.floor(reqItem.quantity));
      if (product.stock < qty) {
        throw new Error(
          `Stock insuficiente para ${product.name}. Disponibles en sala: ${product.stock}.`
        );
      }
      subtotalCents += product.priceCents * qty;
      resolvedItems.push({ product, quantity: qty });
    }

    const normalizedCoupon = input.couponCode?.trim().toUpperCase() || null;
    let discountCents = 0;
    if (normalizedCoupon === 'ESTUDIO10') {
      discountCents = Math.round(subtotalCents * 0.1);
    } else if (normalizedCoupon === 'TALLER50') {
      discountCents = Math.min(subtotalCents, 5000);
    }

    const shippingCents = input.shippingMethod === 'express' ? 3500 : 0;
    const totalCents = Math.max(0, subtotalCents - discountCents + shippingCents);
    const now = new Date().toISOString();
    const orderNumber = `CB-2026-${Math.floor(1100 + Math.random() * 8800)}`;
    const last4 = digits.slice(-4);
    const paymentBrand = digits.startsWith('5') ? 'Mastercard' : 'Visa';
    const paymentRef = `ch_sim_${crypto.randomBytes(3).toString('hex')}`;

    const orderRes = db
      .prepare(`
        INSERT INTO orders (
          order_number, user_id, customer_name, customer_email,
          shipping_address, shipping_city, shipping_notes, shipping_method,
          subtotal_cents, discount_cents, shipping_cents, total_cents,
          coupon_code, payment_brand, payment_last4, payment_ref, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        orderNumber,
        input.userId,
        input.customerName.trim(),
        input.customerEmail.trim().toLowerCase(),
        input.shippingAddress.trim(),
        input.shippingCity.trim(),
        input.shippingNotes.trim(),
        input.shippingMethod,
        subtotalCents,
        discountCents,
        shippingCents,
        totalCents,
        discountCents > 0 ? normalizedCoupon : null,
        paymentBrand,
        last4,
        paymentRef,
        'pagado',
        now
      );

    const orderId = Number(orderRes.lastInsertRowid);
    const insertItem = db.prepare(`
      INSERT INTO order_items (
        order_id, product_id, product_slug, product_name, product_image, quantity, unit_price_cents
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const decStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');

    for (const entry of resolvedItems) {
      insertItem.run(
        orderId,
        entry.product.id,
        entry.product.slug,
        entry.product.name,
        entry.product.imageUrl,
        entry.quantity,
        entry.product.priceCents
      );
      decStock.run(entry.quantity, entry.product.id);
    }

    db.exec('COMMIT');

    const createdOrder = getOrderByNumber(orderNumber)!;

    db.prepare(`
      INSERT INTO emails (recipient_email, recipient_name, subject, category, related_order_number, body_html, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      createdOrder.customerEmail,
      createdOrder.customerName,
      `Orden ${createdOrder.orderNumber} recibida en taller`,
      'confirmacion_compra',
      createdOrder.orderNumber,
      buildOrderConfirmationHtml(createdOrder),
      now
    );

    logTelemetry(
      'order_completed',
      'info',
      'stripe-pay',
      `Orden ${orderNumber} pagada (${paymentBrand} ${last4})`,
      { orderNumber, totalCents, items: resolvedItems.length }
    );
    logTelemetry(
      'email_dispatched',
      'info',
      'resend-mail',
      `Confirmación de compra enviada a ${createdOrder.customerEmail}`,
      { orderNumber }
    );

    return { ok: true, order: createdOrder };
  } catch (err) {
    db.exec('ROLLBACK');
    const message = err instanceof Error ? err.message : 'No se pudo procesar la orden.';
    return { ok: false, error: message };
  }
}

export function updateOrderStatus(orderId: number, status: OrderStatus): Order | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as
    | Record<string, unknown>
    | undefined;
  if (!row) return null;

  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, orderId);
  const updated = hydrateOrders([
    db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as Record<string, unknown>,
  ])[0];

  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO emails (recipient_email, recipient_name, subject, category, related_order_number, body_html, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    updated.customerEmail,
    updated.customerName,
    `Estado actualizado: orden ${updated.orderNumber}`,
    'estado_pedido',
    updated.orderNumber,
    buildOrderStatusHtml(updated, status),
    now
  );

  logTelemetry(
    'order_status_changed',
    'info',
    'resend-mail',
    `Orden ${updated.orderNumber} marcada como ${status}; aviso enviado a ${updated.customerEmail}`,
    { orderId, status }
  );

  return updated;
}

export function listSimulatedEmails(recipientFilter?: string): SimulatedEmail[] {
  const db = getDb();
  const rows = recipientFilter
    ? (db
        .prepare('SELECT * FROM emails WHERE LOWER(recipient_email) = LOWER(?) ORDER BY id DESC')
        .all(recipientFilter) as Array<Record<string, unknown>>)
    : (db.prepare('SELECT * FROM emails ORDER BY id DESC LIMIT 50').all() as Array<
        Record<string, unknown>
      >);

  return rows.map((r) => ({
    id: Number(r.id),
    recipientEmail: String(r.recipient_email),
    recipientName: String(r.recipient_name),
    subject: String(r.subject),
    category: String(r.category) as SimulatedEmail['category'],
    relatedOrderNumber: r.related_order_number ? String(r.related_order_number) : null,
    bodyHtml: String(r.body_html),
    createdAt: String(r.created_at),
  }));
}

export function logTelemetry(
  eventType: string,
  level: TelemetryEvent['level'],
  service: TelemetryEvent['service'],
  summary: string,
  metadata: Record<string, unknown> = {}
) {
  const db = getDb();
  db.prepare(`
    INSERT INTO telemetry_events (event_type, level, service, summary, metadata_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(eventType, level, service, summary, JSON.stringify(metadata), new Date().toISOString());
}

export function listTelemetryEvents(limit = 30): TelemetryEvent[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM telemetry_events ORDER BY id DESC LIMIT ?')
    .all(limit) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: Number(r.id),
    eventType: String(r.event_type),
    level: String(r.level) as TelemetryEvent['level'],
    service: String(r.service) as TelemetryEvent['service'],
    summary: String(r.summary),
    metadataJson: String(r.metadata_json),
    createdAt: String(r.created_at),
  }));
}
