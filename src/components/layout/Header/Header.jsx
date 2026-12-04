// ============================================
// Header.jsx – Site header (Sketchbook · center action · who dis?)
// center:         custom center node; defaults to the disco ball
// showViewToggle: list/feed toggle; defaults to on, except on the About page
// ============================================
import ViewToggle from "./ViewToggle.jsx";
import DiscoButton from "./DiscoButton.jsx";

export default function Header({ viewMode = "list", center, showViewToggle }) {
  // Check if current page is About page
  const currentPath = typeof window !== 'undefined'
    ? window.location.pathname.replace(/\/$/, '')
    : '';
  const isAboutPage = currentPath === '/sarah-heitz' || currentPath === '/about';
  const withViewToggle = showViewToggle ?? !isAboutPage;

  return (
    <header className="header">
      {/* Left: Sketchbook + View Toggle */}
      <div className="header__left">
        <a href="/" className="text-3">
          <div className="header__link">Sketchbook</div>
        </a>
        {withViewToggle && <ViewToggle viewMode={viewMode} />}
      </div>

      {/* Center: Disco by default (grid centered) */}
      <div className="header__center">
        {center ?? <DiscoButton />}
      </div>

      {/* Right: who dis? */}
      <div className="header__right">
        <a href="/sarah-heitz" className="text-3">
          <div className="header__link">who dis?</div>
        </a>
      </div>
    </header>
  );
}
