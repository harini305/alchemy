import './globals.css';

export const metadata = {
  title: 'Yoga Bali | Alchemy Yoga & Meditation Center, Ubud & Uluwatu',
  description:
    'At the Alchemy Yoga and Meditation Center we are committed to sharing the radically life affirming practices of traditional tantra and hatha yoga in a way that is accessible and relevant to the modern practitioner.',
  icons: { icon: '/favicon.png' },
};

export const viewport = { themeColor: '#1d1612' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Hide reveal targets before first paint (not under reduced motion); CSS failsafe shows them after 3s if JS never runs. */}
        <script dangerouslySetInnerHTML={{ __html: "if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')" }} />
        <link rel="preload" as="font" type="font/woff2" href="/fonts/lexend-exa-latin-300-normal.woff2" crossOrigin="" />
        <link rel="preload" as="font" type="font/woff2" href="/fonts/instrument-sans-latin-400-normal.woff2" crossOrigin="" />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {/* Shell-dome mask traced from the IBUKU bamboo roofs */}
        <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
          <clipPath id="shell-dome" clipPathUnits="objectBoundingBox">
            <path d="M0,1 L0,0.3 C0.06,0.11 0.27,0 0.5,0 C0.73,0 0.94,0.11 1,0.3 L1,1 Z" />
          </clipPath>
        </svg>
        {children}
      </body>
    </html>
  );
}
