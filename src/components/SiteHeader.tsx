import { useEffect, useState } from 'react';
import { BrandMark } from './BrandMark';

export type RoutePath =
  | '/'
  | '/planner'
  | '/loads'
  | '/systems'
  | '/architecture'
  | '/team'
  | '/contact'
  | '/account';

interface SiteHeaderProps {
  currentPath: RoutePath;
  onNavigate: (path: RoutePath) => void;
  accountEmail: string | null;
}

const DESKTOP_NAV_ITEMS: { path: RoutePath; label: string }[] = [
  { path: '/planner', label: 'Planner' },
  { path: '/loads', label: 'Loads' },
  { path: '/systems', label: 'Systems' },
  { path: '/architecture', label: 'Architecture' },
  { path: '/contact', label: 'Support' },
];

const ALL_MENU_ITEMS: { path: RoutePath; label: string; note: string }[] = [
  { path: '/', label: 'Overview', note: 'Start page and telemetry summary' },
  { path: '/planner', label: 'System planner', note: 'Size roof arrays, storage, and tariffs' },
  { path: '/loads', label: 'Circuit loads', note: 'Audit home and workshop appliances' },
  { path: '/systems', label: 'Reference systems', note: 'Load curated home blueprints' },
  { path: '/architecture', label: 'Architecture', note: 'Inverter and LFP modeling specs' },
  { path: '/team', label: 'Engineering team', note: 'Meet the model builders' },
  { path: '/contact', label: 'Support & FAQ', note: 'Ask questions or book a review' },
  { path: '/account', label: 'Workspace', note: 'Sign in and back up scenarios' },
];

export function SiteHeader({ currentPath, onNavigate, accountEmail }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, path: RoutePath) => {
    event.preventDefault();
    setMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header__inner">
          <a
            href="#/"
            className="brand-link"
            onClick={(e) => handleLinkClick(e, '/')}
            aria-current={currentPath === '/' ? 'page' : undefined}
          >
            <BrandMark size={26} />
            <span>Sunyard</span>
          </a>

          <nav className="navigation" aria-label="Primary navigation">
            {DESKTOP_NAV_ITEMS.map((item) => (
              <a
                key={item.path}
                href={`#${item.path}`}
                className={`nav-link${currentPath === item.path ? ' is-active' : ''}`}
                onClick={(e) => handleLinkClick(e, item.path)}
                aria-current={currentPath === item.path ? 'page' : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="header__actions-compact">
            <a
              href="#/planner"
              className={`nav-link--inline-mobile${currentPath === '/planner' ? ' is-active' : ''}`}
              onClick={(e) => handleLinkClick(e, '/planner')}
              aria-current={currentPath === '/planner' ? 'page' : undefined}
            >
              Planner
            </a>
            <a
              href="#/loads"
              className={`nav-link--inline-mobile${currentPath === '/loads' ? ' is-active' : ''}`}
              onClick={(e) => handleLinkClick(e, '/loads')}
              aria-current={currentPath === '/loads' ? 'page' : undefined}
            >
              Loads
            </a>
            <a
              href="#/account"
              className={`header__account-link${currentPath === '/account' ? ' is-active' : ''}`}
              onClick={(e) => handleLinkClick(e, '/account')}
              aria-current={currentPath === '/account' ? 'page' : undefined}
            >
              {accountEmail ? 'Workspace' : 'Sign in'}
            </a>
            <button
              type="button"
              className="menu-button"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMenuOpen(true)}
            >
              <span>Menu</span>
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="overlay-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
        >
          <div className="overlay-menu__top">
            <span className="h3">Sunyard navigation</span>
            <button
              type="button"
              className="button button--sm"
              onClick={() => setMenuOpen(false)}
              autoFocus
            >
              Close
            </button>
          </div>

          <div className="overlay-menu__list">
            {ALL_MENU_ITEMS.map((item) => (
              <a
                key={item.path}
                href={`#${item.path}`}
                className={`overlay-menu__item${currentPath === item.path ? ' is-active' : ''}`}
                onClick={(e) => handleLinkClick(e, item.path)}
                aria-current={currentPath === item.path ? 'page' : undefined}
              >
                <span className="stack-xs">
                  <span>{item.label}</span>
                  <span className="small-text">{item.note}</span>
                </span>
                <span aria-hidden="true">-&gt;</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

