import type { LinksFunction } from 'react-router';

/** Inter for text, Archivo (semi-condensed, see tailwind.css) for display. */
export const pagodaFontLinks: LinksFunction = () => [
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Archivo:wdth,wght@75..100,500..800&display=swap',
  },
];
