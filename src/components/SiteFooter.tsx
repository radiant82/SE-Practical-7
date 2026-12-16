import { BrandMark } from './BrandMark';
import type { RoutePath } from './SiteHeader';

interface SiteFooterProps {
  onNavigate: (path: RoutePath) => void;
}

export function SiteFooter({ onNavigate }: SiteFooterProps) {
  const go = (event: React.MouseEvent<HTMLAnchorElement>, path: RoutePath) => {
    event.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer">
          <div className="grid-4">
            <div className="stack-sm">
              <div className="row-wrap">
                <BrandMark size={24} />
                <span className="h3">Sunyard</span>
              </div>
              <p className="body-text">
                Transparent solar array and battery sizing for homes and small workshops.
              </p>
              <span className="small-text">Local storage sync · Zero tracking pixels</span>
            </div>

            <div className="stack-xs">
              <h2 className="h2">Workbench</h2>
              <a href="#/" className="footer-link" onClick={(e) => go(e, '/')}>
                Overview
              </a>
              <a href="#/planner" className="footer-link" onClick={(e) => go(e, '/planner')}>
                System planner
              </a>
              <a href="#/loads" className="footer-link" onClick={(e) => go(e, '/loads')}>
                Circuit loads
              </a>
              <a href="#/systems" className="footer-link" onClick={(e) => go(e, '/systems')}>
                Reference systems
              </a>
            </div>

            <div className="stack-xs">
              <h2 className="h2">Engineering</h2>
              <a href="#/architecture" className="footer-link" onClick={(e) => go(e, '/architecture')}>
                Methodology &amp; specs
              </a>
              <a href="#/team" className="footer-link" onClick={(e) => go(e, '/team')}>
                Engineering team
              </a>
              <a href="#/contact" className="footer-link" onClick={(e) => go(e, '/contact')}>
                Questions &amp; review
              </a>
            </div>

            <div className="stack-xs">
              <h2 className="h2">Workspace</h2>
              <a href="#/account" className="footer-link" onClick={(e) => go(e, '/account')}>
                Sign in &amp; backups
              </a>
              <p className="small-text">
                Modeled curves assume 84% PV derate and 92% round-trip LFP storage efficiency.
              </p>
            </div>
          </div>
        </div>

        <hr className="divider" />

        <div className="footer--2 row-wrap" style={{ justifyContent: 'space-between' }}>
          <span className="small-text">Sunyard Microgrid Studio · Original open solar math</span>
          <span className="small-text">Keyboard navigable · WCAG AA palette</span>
        </div>
      </div>
    </footer>
  );
}

