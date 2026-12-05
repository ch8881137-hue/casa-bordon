import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <p className="site-footer__statement">
          Instrumentos elegidos por oído, entregados listos para grabar.
        </p>

        <nav className="site-footer__nav" aria-label="Pie de página">
          <Link href="/catalogo" className="nav-link">
            Catálogo completo
          </Link>
          <Link href="/checkout" className="nav-link">
            Bolsa y caja simulada
          </Link>
          <Link href="/cuenta" className="nav-link">
            Mis pedidos
          </Link>
          <Link href="/correos" className="nav-link">
            Bandeja Resend simulada
          </Link>
          <Link href="/admin" className="nav-link">
            Panel de taller e inventario
          </Link>
          <Link href="/acceso" className="nav-link">
            Cambiar cuenta demo
          </Link>
        </nav>

        <div className="site-footer__meta">
          <p>
            Entorno local con SQLite, sesiones firmadas, pagos sandbox y correos Resend.
          </p>
          <p className="site-footer__credits" data-credits="true">
            Photographs:{' '}
            <a href="https://commons.wikimedia.org/wiki/File:A_luthier_at_work_on_a_violin_02.jpg">
              Kritzolina
            </a>{' '}
            (CC BY-SA 4.0),{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Man_playing_an_acoustic_brazilian_guitar_(Viol%C3%A3o)_on_Marco_Zero_Square,_Refice,_Pernambuco,_Brazil.jpg">
              Wilfredor
            </a>{' '}
            (CC0),{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Bra%C4%8D_and_%C4%8Celo_on_the_sofa_(2019-04-20_16.48.01_by_Marko_Milivojevic_@PIXNIO_2592510).jpg">
              Marko Milivojevic
            </a>{' '}
            (CC0),{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Kenlon_on_the_sofa.jpg">
              Kenlonofficial
            </a>{' '}
            (CC BY-SA 4.0),{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Neumann_U87_Condenser_Microphone_-_Studio_A,_In_Your_Ear_Studios.jpg">
              Will Fisher from Richmond, VA, United States
            </a>{' '}
            (CC BY-SA 2.0),{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Shure_SM7.jpg">
              The Midnite Wolf
            </a>{' '}
            (CC0),{' '}
            <a href="https://commons.wikimedia.org/wiki/File:ADT_Mixing_Console.jpg">
              Prof. Pod
            </a>{' '}
            (CC BY-SA 4.0),{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Steinway_grand_piano_-_pedals.jpg">
              Fanoftheworld
            </a>{' '}
            (CC0),{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Rob_Bourdon_HQ.jpg">
              Rickard Laurin
            </a>{' '}
            (CC BY-SA 3.0).
          </p>
        </div>
      </div>
    </footer>
  );
}
