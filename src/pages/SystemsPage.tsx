import { BlueprintSchematic } from '../components/SolarCharts';
import type { RoutePath } from '../components/SiteHeader';
import { SYSTEM_BLUEPRINTS } from '../data/catalog';
import type { PlannerConfig } from '../data/solarEngine';

interface SystemsPageProps {
  onLoadBlueprint: (config: PlannerConfig) => void;
  onNavigate: (path: RoutePath) => void;
}

export function SystemsPage({ onLoadBlueprint, onNavigate }: SystemsPageProps) {
  const firstPair = SYSTEM_BLUEPRINTS.slice(0, 2);
  const secondPair = SYSTEM_BLUEPRINTS.slice(2);

  const renderRow = (bp: (typeof SYSTEM_BLUEPRINTS)[number], flip: boolean) => (
    <section key={bp.id} className="section--compact">
      <div className="container">
        <div className={`grid-2${flip ? ' media-flip' : ''}`}>
          <div className="stack-md">
            <span className="tag-chip tag-chip--accent">{bp.tag}</span>
            <h2 className="h3">{bp.title}</h2>
            <p className="body-text">{bp.summary}</p>
            <div className="stack-xs">
              {bp.specs.map((spec) => (
                <span key={spec} className="small-text">
                  · {spec}
                </span>
              ))}
            </div>
            <div className="row-wrap">
              <button
                type="button"
                className="button--accent"
                onClick={() => {
                  onLoadBlueprint({ ...bp.config });
                  onNavigate('/planner');
                }}
              >
                Load into planner
              </button>
              <button
                type="button"
                className="button--2"
                onClick={() => onNavigate('/loads')}
              >
                Inspect loads
              </button>
            </div>
          </div>
          <div className="media-visual">
            <BlueprintSchematic kind={bp.visualKind} title={bp.title} />
          </div>
        </div>
      </div>
    </section>
  );

  return (
    <div>
      {/* Pattern: content block -> text with media x2 -> content block -> text with media */}
      <section className="section">
        <div className="container">
          <div className="reading-measure stack-md">
            <span className="tag-chip">Reference blueprints</span>
            <h1 className="h1">Tested setups for four common buildings.</h1>
            <p className="body-text">
              Each blueprint balances DC array capacity, inverter headroom, and battery autonomy.
              Load any profile into the planner to adjust roof pitch or utility tariffs.
            </p>
          </div>
        </div>
      </section>

      {firstPair.map((bp, idx) => renderRow(bp, idx % 2 === 1))}

      <section className="section--compact">
        <div className="container">
          <div className="card--3 stack-md">
            <div className="reading-measure stack-sm" style={{ margin: 0 }}>
              <span className="tag-chip tag-chip--accent">Sizing rule of thumb</span>
              <h2 className="h3">Match battery capacity to overnight essentials, not midday spikes.</h2>
              <p className="body-text">
                Adding panels lowers unit cost faster than oversizing storage. Size your battery to
                bridge dusk peak tariffs and critical refrigerator or heating circuits.
              </p>
            </div>
          </div>
        </div>
      </section>

      {secondPair.map((bp, idx) => renderRow(bp, idx % 2 === 0))}
    </div>
  );
}

