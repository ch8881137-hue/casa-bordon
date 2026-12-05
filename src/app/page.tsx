import Link from 'next/link';
import { Headphones, ShieldCheck, Sliders, Sparkles } from 'lucide-react';
import { listProducts } from '@/lib/db';
import { HomeCollectionSwitcher } from '@/components/HomeCollectionSwitcher';
import { SoundStageSection } from '@/components/SoundStageSection';
import { AudioPreviewButton } from '@/components/AudioPreviewButton';
import { ScrollReveal, TiltCard } from '@/components/MotionPrimitives';

export const dynamic = 'force-dynamic';

const MARQUEE_ITEMS = [
  'Calibración de puente y alma incluida',
  'Audición acústica Web Audio en tiempo real',
  'Envío térmico doblemente asegurado',
  '30 días de prueba en tu propio estudio',
  'Cupón activo: ESTUDIO10 (10% off)',
  'Previos y micrófonos medidos en banco',
];

export default function HomePage() {
  const products = listProducts();

  return (
    <>
      {/* Cinematic Dark Studio Hero */}
      <section className="hero-cinematic">
        <div className="hero-cinematic__glow" aria-hidden="true" />
        <div className="container stage-layout">
          <div className="stage-copy">
            <span className="hero-pill">
              <Sparkles size={14} aria-hidden="true" />
              <span>Taller de luthería y estudio interactivo</span>
            </span>

            <h1>Instrumentos que puedes escuchar antes de abrir el estuche.</h1>

            <p className="lead">
              Guitarras de maderas macizas, micrófonos de condensador y consolas analógicas calibradas a mano para escenario y grabación.
            </p>

            <div className="stage-actions">
              <Link href="/catalogo" className="gold-btn">
                Explorar catálogo completo
              </Link>
              <a href="#cabina" className="hero-ghost-btn">
                Probar cabina en vivo
              </a>
            </div>

            <div className="hero-metrics">
              <div>
                <strong>24 - 48 h</strong>
                <span>Ajuste en banco</span>
              </div>
              <div>
                <strong>100%</strong>
                <span>Envío asegurado</span>
              </div>
              <div>
                <strong>30 días</strong>
                <span>Prueba en tu sala</span>
              </div>
            </div>
          </div>

          <TiltCard className="hero-showcase-card">
            <figure
              className="hero-showcase-slot"
              data-slot="hero"
              data-alt="Manos de luthier tallando tapa armónica de madera sobre banco de taller"
            >
              <img
                src="/images/catalog/a-luthier-at-work-on-a-violin-02-1920.jpg"
                width={1920}
                height={1280}
                alt="Manos de luthier tallando tapa armónica de madera sobre banco de taller"
                fetchPriority="high"
              />
            </figure>

            <div className="hero-floating-player">
              <div>
                <small>Muestra acústica destacada</small>
                <strong>Violín de Estudio Cremona 4/4</strong>
              </div>
              <AudioPreviewButton
                slug="violin-taller-abeto-arce-4-4"
                category="cuerdas"
                label="Reproducir arco"
              />
            </div>
          </TiltCard>
        </div>
      </section>

      {/* Infinite Gold Studio Ticker */}
      <div className="marquee-strip" aria-label="Beneficios del taller">
        <div className="marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => (
            <span key={idx} className="marquee-item">
              <span>✦</span>
              <span>{text}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Section 1: Interactive Collection with 3D Cards & Sound Preview */}
      <section id="coleccion" className="section-paper">
        <div className="container">
          <ScrollReveal>
            <div className="section-head">
              <div>
                <h2>Selección lista para despacho</h2>
              </div>
              <p className="lead">
                Pulsa <strong>Escuchar</strong> sobre cualquier pieza para oír su timbre sintetizado o agrégala directo a tu bolsa.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={90}>
            <HomeCollectionSwitcher products={products} />
          </ScrollReveal>
        </div>
      </section>

      {/* Section 2: Interactive Web Audio Sound Stage + Live Oscilloscope */}
      <div id="cabina">
        <SoundStageSection />
      </div>

      {/* Section 3: Workshop Craft & Studio Guarantees */}
      <section className="section-band">
        <div className="container">
          <ScrollReveal>
            <div className="section-head">
              <h2>Estándar de banco profesional</h2>
              <p className="lead">
                Cada instrumento pasa por revisión acústica, eléctrica y mecánica antes de viajar.
              </p>
            </div>
          </ScrollReveal>

          <div className="feature-trio">
            <ScrollReveal delayMs={40}>
              <div className="feature-box">
                <span className="feature-box__icon">
                  <Sliders size={20} />
                </span>
                <h3>Octavación a medida</h3>
                <p>
                  Nivelamos cejuela, puente y curvatura del mástil con el calibre exacto que utilizas en estudio o gira.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal delayMs={120}>
              <div className="feature-box">
                <span className="feature-box__icon">
                  <ShieldCheck size={20} />
                </span>
                <h3>Doble embalaje térmico</h3>
                <p>
                  Estuche suspendido con control de humedad y póliza contra cualquier percance durante el traslado.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal delayMs={200}>
              <div className="feature-box">
                <span className="feature-box__icon">
                  <Headphones size={20} />
                </span>
                <h3>Prueba real de 30 días</h3>
                <p>
                  Escúchalo con tus propios previos y monitores; si el timbre no encaja en tu mezcla, gestionamos el cambio.
                </p>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Section 4: Studio Capture Split */}
      <section className="section-paper-lg">
        <div className="container split-feature">
          <ScrollReveal className="split-feature__copy">
            <h2>Captura limpia desde la primera toma</h2>
            <p className="lead">
              Medimos ruido propio, fase y curva de frecuencia en cada micrófono condensador y previo clase A antes de sellar su certificado.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
              <Link href="/catalogo?categoria=estudio" className="gold-btn">
                Ver línea de estudio
              </Link>
              <AudioPreviewButton
                slug="microfono-condensador-estudio-ld87"
                category="estudio"
                label="Escuchar tono de sala"
                variant="full"
              />
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={120}>
            <figure
              className="split-feature__photo"
              data-slot="studio-capture"
              data-alt="Micrófono condensador de gran diafragma suspendido en estudio de grabación"
            >
              <img
                src="/images/catalog/neumann-u87-condenser-microphone-studio-a-in-your-ear-studio-1920.jpg"
                width={1920}
                height={1280}
                alt="Micrófono condensador de gran diafragma suspendido en estudio de grabación"
                loading="lazy"
              />
            </figure>
            <p className="photo-caption">
              Prueba de cápsulas de gran diafragma y previos discretos en sala tratada.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Section 5: Responsive Mobile-Labeled Table */}
      <section className="section-band">
        <div className="container">
          <ScrollReveal>
            <div className="section-head">
              <h2>Tiempos de banco y cobertura</h2>
              <p className="lead">
                Plazos reales de calibración antes de entregar al transporte especializado.
              </p>
            </div>
          </ScrollReveal>

          <div className="atelier-table-wrap">
            <table className="atelier-table">
              <thead>
                <tr>
                  <th scope="col">Familia</th>
                  <th scope="col">Preparación en banco</th>
                  <th scope="col">Modalidad de envío</th>
                  <th scope="col">Garantía directa</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td data-label="Familia">Cuerdas acústicas y violines</td>
                  <td data-label="Preparación" className="num">
                    24 a 48 h
                  </td>
                  <td data-label="Envío">Estuche rígido con higrómetro</td>
                  <td data-label="Garantía" className="num">
                    2 años en taller
                  </td>
                </tr>
                <tr>
                  <td data-label="Familia">Guitarras eléctricas</td>
                  <td data-label="Preparación" className="num">
                    24 h
                  </td>
                  <td data-label="Envío">Caja doble acolchada asegurada</td>
                  <td data-label="Garantía" className="num">
                    2 años en electrónica
                  </td>
                </tr>
                <tr>
                  <td data-label="Familia">Micrófonos y consolas</td>
                  <td data-label="Preparación" className="num">
                    24 h
                  </td>
                  <td data-label="Envío">Maleta sellada antichoque</td>
                  <td data-label="Garantía" className="num">
                    3 años en cápsulas
                  </td>
                </tr>
                <tr>
                  <td data-label="Familia">Pianos de cola y baterías</td>
                  <td data-label="Preparación" className="num">
                    72 h
                  </td>
                  <td data-label="Envío">Transporte dedicado de planta baja</td>
                  <td data-label="Garantía" className="num">
                    5 años estructural
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
