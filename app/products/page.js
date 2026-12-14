import LandingNavbar from '@/components/shared/LandingNavbar';
import { PRODUCTS_HTML } from '@/components/landing/productsMarkup';

export const metadata = {
  title: 'Products | Youngpreneurs',
  description:
    'One progressive journey from Class 8 to career — the Innovation Club, Future Titans app, portfolio and oneTAD. Five stages, one student, growing the whole way.',
};

// Dark-green product/journey page built from the approved design export.
// Markup lives in components/landing/productsMarkup.js (HTML string), injected here per the
// marketing-page convention. The shared LandingNavbar replaces the design's own top nav; the
// design keeps its own dark footer. In-page anchors resolve to section ids inside the markup.
export default function Products() {
  return (
    <div style={{ minHeight: '100vh', background: '#071F1B' }}>
      <LandingNavbar />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&display=swap"
      />
      <div
        style={{
          background: '#071F1B',
          color: '#ECFDF5',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          overflowX: 'clip',
        }}
        dangerouslySetInnerHTML={{ __html: PRODUCTS_HTML }}
      />
    </div>
  );
}
