import Link from 'next/link';
import { listProducts } from '@/lib/db';
import { HomeCollectionSwitcher } from '@/components/HomeCollectionSwitcher';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const products = listProducts();

  return (
    <>
      {/* Hero — Stage Posture */}
      <section className="hero-stage">
        <div className="container stage-layout">
          <div className="stage-copy">
            <h1>Instrumentos calibrados antes de salir.</h1>
            <p className="lead">
              Cuerdas, micrófonos y consolas revisados en banco para estudio y escenario.
            </p>
            <div className="stage-actions">
              <Link href="/catalogo" className="btn">
                Explorar catálogo
              </Link>
              <a href="#coleccion" className="link-slate">
                Ver piezas en sala
              </a>
            </div>
          </div>

          <div className="matted-print">
            <figure
              className="matted-print__slot"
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
            <div className="matted-print__meta">
              <span>Banco de ajuste, Ciudad de México</span>
              <span className="pencilled">Catálogo 01 al 09</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Plain delivery & bench setup facts (Rows on paper-2 band) */}
      <section className="section-band">
        <div className="container">
          <div className="section-head">
            <h2>Ajuste de banco y envío asegurado.</h2>
            <p className="lead">
              Cada instrumento pasa por mesa antes de salir.
            </p>
          </div>

          <ul className="ruled-list">
            <li className="ruled-list__row">
              <h3>Octavación a medida</h3>
              <p>
                Nivelamos cejuela, puente y alma con tu calibre habitual.
              </p>
            </li>
            <li className="ruled-list__row">
              <h3>Doble embalaje térmico</h3>
              <p>
                Estuche suspendido con seguro total frente a cambios de humedad.
              </p>
            </li>
            <li className="ruled-list__row">
              <h3>Treinta días en tu sala</h3>
              <p>
                Pruébalo con tus monitores; si no encaja, gestionamos el retorno.
              </p>
            </li>
          </ul>
        </div>
      </section>

      {/* Section 2: Interactive Atelier Blotter Switcher + Catalogue Offer Grid */}
      <section id="coleccion" className="section-paper">
        <div className="container">
          <div className="section-head">
            <h2>Piezas listas para despacho.</h2>
            <p className="lead">
              Selecciona una familia para consultar inventario real y agregar a tu bolsa.
            </p>
          </div>

          <HomeCollectionSwitcher products={products} />
        </div>
      </section>

      {/* Section 3: The instrument in studio use (Split) */}
      <section className="section-paper-lg">
        <div className="container split-feature">
          <div className="split-feature__copy">
            <h2>Captura limpia desde la primera toma.</h2>
            <p className="lead">
              Medimos ruido propio, fase y respuesta de cada micrófono y previo analógico antes de sellar su hoja de banco.
            </p>
            <Link href="/catalogo?categoria=estudio" className="link-slate">
              Revisar microfonía y consolas
            </Link>
          </div>

          <div>
            <figure
              className="split-feature__photo"
              data-slot="studio-capture"
              data-alt="Micrófono condensador de gran diafragma suspendido en estudio de grabación"
            >
              <img
                src="/images/catalog/neumann-u87-condenser-microphone-studio-a-in-your-ear-studio-1920.jpg"
                width={1920}
                height={1280}
                alt=""
                loading="lazy"
              />
            </figure>
            <p className="photo-caption">
              Prueba de cápsulas de gran diafragma y previos discretos en sala tratada.
            </p>
          </div>
        </div>
      </section>

      {/* Section 4: Workshop preparation & guarantee table (Close on plain facts) */}
      <section className="section-band">
        <div className="container">
          <div className="section-head">
            <h2>Tiempos de banco y cobertura.</h2>
            <p className="lead">
              Plazos reales de preparación antes de entregar al transporte especializado.
            </p>
          </div>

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
                  <td>Cuerdas acústicas y violines</td>
                  <td className="num">24 a 48 h</td>
                  <td>Estuche rígido con higrómetro</td>
                  <td className="num">2 años en taller</td>
                </tr>
                <tr>
                  <td>Guitarras eléctricas</td>
                  <td className="num">24 h</td>
                  <td>Caja doble acolchada asegurada</td>
                  <td className="num">2 años en electrónica</td>
                </tr>
                <tr>
                  <td>Micrófonos y consolas</td>
                  <td className="num">24 h</td>
                  <td>Maleta sellada antichoque</td>
                  <td className="num">3 años en cápsulas</td>
                </tr>
                <tr>
                  <td>Pianos de cola y baterías</td>
                  <td className="num">72 h</td>
                  <td>Transporte dedicado de planta baja</td>
                  <td className="num">5 años estructural</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
