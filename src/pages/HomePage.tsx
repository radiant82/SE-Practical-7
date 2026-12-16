import { useMemo } from 'react';
import {
  HourlyFlowChart,
  PaybackLedgerChart,
  RoofDiagramSvg,
} from '../components/SolarCharts';
import type { RoutePath } from '../components/SiteHeader';
import {
  simulateMicrogrid,
  type PlannerConfig,
  type SeasonPreset,
  type TariffMode,
} from '../data/solarEngine';

interface HomePageProps {
  config: PlannerConfig;
  onUpdateConfig: (patch: Partial<PlannerConfig>) => void;
  onNavigate: (path: RoutePath) => void;
}

export function HomePage({ config, onUpdateConfig, onNavigate }: HomePageProps) {
  const sim = useMemo(() => simulateMicrogrid(config), [config]);

  const setSeason = (season: SeasonPreset) => onUpdateConfig({ season });
  const setBattery = (batteryKwh: number) => onUpdateConfig({ batteryKwh });
  const setTariff = (tariffMode: TariffMode) => onUpdateConfig({ tariffMode });

  return (
    <div>
      {/* 1. Content Block: Display-led Hero */}
      <section className="section">
        <div className="container">
          <div className="reading-measure stack-lg">
            <div className="stack-md">
              <div className="row-wrap">
                <span className="tag-chip tag-chip--accent">Sunyard v2.4</span>
                <span className="tag-chip">Open solar &amp; battery math</span>
              </div>
              <h1 className="h1">Size roof solar and batteries with real numbers.</h1>
              <p className="body-text">
                Model hourly sun output against your actual circuits before buying hardware.
                Compare utility tariffs, storage reserve, and payback years in one place.
              </p>
            </div>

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
                className="button--2"
                onClick={() => onNavigate('/loads')}
              >
                Audit circuit loads
              </button>
            </div>

            <div className="card--muted">
              <div className="grid-3">
                <div className="stack-xs">
                  <span className="small-text">Active array</span>
                  <span className="h3">{config.arrayKw.toFixed(1)} kW DC</span>
                </div>
                <div className="stack-xs">
                  <span className="small-text">Storage reserve</span>
                  <span className="h3">{config.batteryKwh} kWh LFP</span>
                </div>
                <div className="stack-xs">
                  <span className="small-text">Self-powered share</span>
                  <span className="h3">{sim.selfSufficiencyPct}% daily</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Text with Media #1: Roof & Sun Arc */}
      <section className="section--compact">
        <div className="container">
          <div className="grid-2">
            <div className="stack-md">
              <span className="tag-chip">01 · Roof geometry</span>
              <h3 className="h3">Check seasonal sun angles against your roof pitch.</h3>
              <p className="body-text">
                South roofs peak hard at noon while east-west roofs stretch daylight. Switch
                seasons below to see how winter sun drops your usable hours.
              </p>
              <div className="row-wrap" role="group" aria-label="Preview season">
                {(['summer', 'equinox', 'winter'] as SeasonPreset[]).map((season) => (
                  <button
                    key={season}
                    type="button"
                    className="toggle"
                    aria-pressed={config.season === season}
                    onClick={() => setSeason(season)}
                  >
                    {season === 'summer'
                      ? 'Summer solstice'
                      : season === 'equinox'
                        ? 'Spring equinox'
                        : 'Winter low sun'}
                  </button>
                ))}
              </div>
            </div>

            <div className="media-visual">
              <RoofDiagramSvg
                orientation={config.orientation}
                season={config.season}
                arrayKw={config.arrayKw}
                peakSunHours={sim.peakSunHours}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Text with Media #2: 24-Hour Dispatch */}
      <section className="section--compact">
        <div className="container">
          <div className="grid-2 media-flip">
            <div className="stack-md">
              <span className="tag-chip tag-chip--alt">02 · Storage dispatch</span>
              <h3 className="h3">Watch solar surplus shift into evening circuit hours.</h3>
              <p className="body-text">
                Midday sun charges your pack before peak evening rates begin. Toggle battery sizes
                to watch overnight grid draw flatten out.
              </p>
              <div className="row-wrap" role="group" aria-label="Preview battery size">
                {[0, 10, 13.5, 27].map((kwh) => (
                  <button
                    key={kwh}
                    type="button"
                    className="toggle"
                    aria-pressed={config.batteryKwh === kwh}
                    onClick={() => setBattery(kwh)}
                  >
                    {kwh === 0 ? 'No battery' : `${kwh} kWh`}
                  </button>
                ))}
              </div>
              <div>
                <button
                  type="button"
                  className="button"
                  onClick={() => onNavigate('/planner')}
                >
                  Tune full array
                </button>
              </div>
            </div>

            <div className="media-visual">
              <HourlyFlowChart hourly={sim.hourly} />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Text with Media #3: Payback & Tariff Ledger */}
      <section className="section--compact">
        <div className="container">
          <div className="grid-2">
            <div className="stack-md">
              <span className="tag-chip">03 · Tariff ledger</span>
              <h3 className="h3">Compare flat billing against time-of-use utility peaks.</h3>
              <p className="body-text">
                Utility peak windows make stored solar far more valuable than exports. Switch
                tariff modes to test how quickly hardware pays itself back.
              </p>
              <div className="row-wrap" role="group" aria-label="Preview tariff mode">
                <button
                  type="button"
                  className="toggle"
                  aria-pressed={config.tariffMode === 'tou'}
                  onClick={() => setTariff('tou')}
                >
                  Time-of-use ($0.42 peak)
                </button>
                <button
                  type="button"
                  className="toggle"
                  aria-pressed={config.tariffMode === 'flat'}
                  onClick={() => setTariff('flat')}
                >
                  Flat rate ($0.18)
                </button>
              </div>
            </div>

            <div className="media-visual">
              <PaybackLedgerChart
                systemCostUsd={sim.systemCostUsd}
                annualSavingsUsd={sim.annualSavingsUsd}
                paybackYears={sim.paybackYears}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. Closing Content Block CTA */}
      <section className="section">
        <div className="container">
          <div className="card--3 stack-md">
            <div className="reading-measure stack-md" style={{ margin: 0 }}>
              <span className="tag-chip tag-chip--accent">Ready to model</span>
              <h2 className="display-stat">Build your system baseline in five minutes.</h2>
              <p className="body-text">
                Start from an empty circuit sheet or load one of four architectural presets. Every
                calculation stays private inside your browser workspace.
              </p>
              <div className="row-wrap">
                <button
                  type="button"
                  className="button--accent"
                  onClick={() => onNavigate('/planner')}
                >
                  Launch system planner
                </button>
                <button
                  type="button"
                  className="button"
                  onClick={() => onNavigate('/systems')}
                >
                  Browse blueprints
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

