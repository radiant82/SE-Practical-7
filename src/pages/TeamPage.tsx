import { DisclosureList } from '../components/DisclosureList';
import type { RoutePath } from '../components/SiteHeader';
import { FAQ_ITEMS, TEAM_MEMBERS } from '../data/catalog';

interface TeamPageProps {
  onNavigate: (path: RoutePath) => void;
}

export function TeamPage({ onNavigate }: TeamPageProps) {
  return (
    <div>
      {/* Pattern: call to action -> text with media x3 -> frequently asked questions */}
      <section className="section">
        <div className="container">
          <div className="card--3 stack-md">
            <div className="reading-measure stack-md" style={{ margin: 0 }}>
              <span className="tag-chip tag-chip--accent">Engineering collective</span>
              <h1 className="h1">Built by grid engineers who wanted clean math.</h1>
              <p className="body-text">
                Sunyard grew out of independent residential energy audits. We publish the exact
                derate numbers and dispatch formulas behind every chart.
              </p>
              <div className="row-wrap">
                <button
                  type="button"
                  className="button--accent"
                  onClick={() => onNavigate('/planner')}
                >
                  Open system planner
                </button>
                <button
                  type="button"
                  className="button"
                  onClick={() => onNavigate('/contact')}
                >
                  Book technical review
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {TEAM_MEMBERS.map((member, idx) => (
        <section key={member.id} className="section--compact">
          <div className="container">
            <div className={`grid-2${idx % 2 === 1 ? ' media-flip' : ''}`}>
              <div className="stack-md">
                <span className="tag-chip">{member.badgeCode} · {member.role}</span>
                <h2 className="h3">{member.name}</h2>
                <p className="body-text">{member.bio}</p>
                <span className="small-text">Primary focus: {member.focus}</span>
              </div>

              <div className="media-visual">
                <div className="media-frame">
                  <svg
                    viewBox="0 0 320 180"
                    width="100%"
                    role="img"
                    aria-label={`Geometric engineering emblem for ${member.name}, ${member.role}`}
                  >
                    <rect width="320" height="180" rx="6" fill="#fdfff3" />
                    <rect x="24" y="24" width="96" height="132" rx="6" fill="#8b5d4d" stroke="#170d09" strokeWidth="2" />
                    <circle cx="72" cy="70" r="24" fill="#a5d02f" stroke="#170d09" strokeWidth="2" />
                    <rect x="44" y="106" width="56" height="28" rx="4" fill="#e1d9c9" stroke="#170d09" strokeWidth="1.5" />
                    <rect x="144" y="34" width="152" height="18" rx="4" fill="#3858e9" />
                    <rect x="144" y="66" width="120" height="12" rx="4" fill="#e1d9c9" />
                    <rect x="144" y="90" width="140" height="12" rx="4" fill="#e1d9c9" />
                    <text x="144" y="140" fill="#170d09" fontSize="14" fontFamily="JetBrains Mono, monospace">
                      {member.badgeCode} // VERIFIED
                    </text>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}

      <section className="section">
        <div className="container">
          <div className="reading-measure stack-md">
            <h2 className="h3">Engineering &amp; audit answers</h2>
            <DisclosureList items={FAQ_ITEMS} />
          </div>
        </div>
      </section>
    </div>
  );
}

