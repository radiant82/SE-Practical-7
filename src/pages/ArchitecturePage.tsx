import { DisclosureList } from '../components/DisclosureList';
import type { RoutePath } from '../components/SiteHeader';
import { FAQ_ITEMS } from '../data/catalog';

interface ArchitecturePageProps {
  onNavigate: (path: RoutePath) => void;
}

export function ArchitecturePage({ onNavigate }: ArchitecturePageProps) {
  return (
    <div>
      {/* Pattern: hero -> content block -> text with media x3 -> content block -> text with media x2 */}
      <section className="section">
        <div className="container">
          <div className="reading-measure stack-md">
            <span className="tag-chip tag-chip--alt">Methodology &amp; physics</span>
            <h1 className="h1">Honest solar math shows winter troughs too.</h1>
            <p className="body-text">
              Sales quotes often multiply nameplate watts by summer sunshine. Sunyard models hourly
              irradiance, inverter limits, and battery reserve floors honestly.
            </p>
            <div className="row-wrap">
              <button
                type="button"
                className="button--accent"
                onClick={() => onNavigate('/planner')}
              >
                Open planner
              </button>
              <button
                type="button"
                className="button--2"
                onClick={() => onNavigate('/team')}
              >
                Meet the engineers
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="section--compact">
        <div className="container">
          <div className="card--2">
            <div className="grid-3">
              <div className="stack-xs">
                <span className="small-text">System derate factor</span>
                <span className="display-stat">84%</span>
                <span className="body-text">Accounts for heat, wiring drop, and soiling.</span>
              </div>
              <div className="stack-xs">
                <span className="small-text">DC / AC inverter ratio</span>
                <span className="display-stat">1.25</span>
                <span className="body-text">Improves low-light harvest in morning hours.</span>
              </div>
              <div className="stack-xs">
                <span className="small-text">LFP round-trip efficiency</span>
                <span className="display-stat">92%</span>
                <span className="body-text">Tracks DC-to-AC conversion and thermal overhead.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Text with Media x3 */}
      <section className="section--compact">
        <div className="container">
          <div className="grid-2">
            <div className="stack-md">
              <span className="tag-chip">Stage 01</span>
              <h2 className="h3">Hourly irradiance beats flat daily averages.</h2>
              <p className="body-text">
                Two roofs producing twenty kilowatt-hours can interact very differently with home
                loads. A south roof spikes near noon while east-west spreads generation.
              </p>
            </div>
            <div className="media-frame">
              <svg viewBox="0 0 360 160" width="100%" role="img" aria-label="Comparison of south noon peak vs east-west plateau curve">
                <rect width="360" height="160" rx="6" fill="#fdfff3" />
                <path d="M 30 130 Q 180 14 330 130" fill="none" stroke="#a5d02f" strokeWidth="4" />
                <path d="M 30 130 Q 110 52 180 78 Q 250 52 330 130" fill="none" stroke="#3858e9" strokeWidth="3" strokeDasharray="6 4" />
                <text x="42" y="28" fill="#170d09" fontSize="11" fontFamily="Space Grotesk, sans-serif">
                  Solid: South · Dashed: East-West
                </text>
              </svg>
            </div>
          </div>
        </div>
      </section>

      <section className="section--compact">
        <div className="container">
          <div className="grid-2 media-flip">
            <div className="stack-md">
              <span className="tag-chip">Stage 02</span>
              <h2 className="h3">Protected reserve preserves lithium iron phosphate cycle life.</h2>
              <p className="body-text">
                Sunyard holds ten percent capacity in reserve so deep winter days never over-discharge
                cells. Remaining capacity dispatches automatically across evening peaks.
              </p>
            </div>
            <div className="media-frame media-frame--surface">
              <svg viewBox="0 0 360 160" width="100%" role="img" aria-label="Battery allocation showing 90% usable cycling window and 10% protection floor">
                <rect width="360" height="160" rx="6" fill="#8b5d4d" />
                <rect x="28" y="46" width="268" height="68" rx="6" fill="#a5d02f" stroke="#170d09" strokeWidth="2" />
                <rect x="296" y="46" width="36" height="68" rx="4" fill="#e6c9c9" stroke="#170d09" strokeWidth="2" />
                <text x="162" y="85" textAnchor="middle" fill="#111111" fontSize="14" fontFamily="Space Grotesk, sans-serif">
                  90% Usable Dispatch
                </text>
                <text x="314" y="85" textAnchor="middle" fill="#170d09" fontSize="10" fontFamily="JetBrains Mono, monospace">
                  10%
                </text>
              </svg>
            </div>
          </div>
        </div>
      </section>

      <section className="section--compact">
        <div className="container">
          <div className="grid-2">
            <div className="stack-md">
              <span className="tag-chip">Stage 03</span>
              <h2 className="h3">Inverter clipping trims rare peaks for higher winter efficiency.</h2>
              <p className="body-text">
                Pairing a 6.4 kW array with a 5.1 kW inverter avoids paying for unused AC headroom
                while raising conversion efficiency on cloudy afternoons.
              </p>
            </div>
            <div className="media-frame">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Array DC</th>
                    <th>Inverter AC</th>
                    <th>DC/AC</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>4.8 kW</td>
                    <td>3.8 kW</td>
                    <td>1.26</td>
                  </tr>
                  <tr>
                    <td>6.4 kW</td>
                    <td>5.1 kW</td>
                    <td>1.25</td>
                  </tr>
                  <tr>
                    <td>9.6 kW</td>
                    <td>7.6 kW</td>
                    <td>1.26</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Mid Content Block + FAQ */}
      <section className="section--compact">
        <div className="container">
          <div className="reading-measure stack-md">
            <h2 className="h3">Frequently audited modeling questions</h2>
            <DisclosureList items={FAQ_ITEMS.slice(0, 4)} />
          </div>
        </div>
      </section>
    </div>
  );
}

