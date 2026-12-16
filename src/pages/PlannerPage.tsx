import { useMemo, useState } from 'react';
import {
  HourlyFlowChart,
  MonthlyBalanceChart,
  PaybackLedgerChart,
  RoofDiagramSvg,
} from '../components/SolarCharts';
import { STARTER_SCENARIOS } from '../data/catalog';
import {
  simulateMicrogrid,
  type LoadProfile,
  type Orientation,
  type PlannerConfig,
  type SeasonPreset,
  type TariffMode,
} from '../data/solarEngine';

interface PlannerPageProps {
  config: PlannerConfig;
  onUpdateConfig: (patch: Partial<PlannerConfig>) => void;
  onReplaceConfig: (next: PlannerConfig) => void;
  savedScenarios: PlannerConfig[];
  onSaveScenario: (scenario: PlannerConfig) => void;
  onDeleteScenario: (id: string) => void;
  onClearScenarios: () => void;
  onRestoreScenarios: () => void;
  circuitTotalKwh: number;
}

export function PlannerPage({
  config,
  onUpdateConfig,
  onReplaceConfig,
  savedScenarios,
  onSaveScenario,
  onDeleteScenario,
  onClearScenarios,
  onRestoreScenarios,
  circuitTotalKwh,
}: PlannerPageProps) {
  const [scenarioName, setScenarioName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [rateError, setRateError] = useState<string | null>(null);
  const [isSyncingTariff, setIsSyncingTariff] = useState(false);
  const [tariffError, setTariffError] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const sim = useMemo(() => simulateMicrogrid(config), [config]);

  const handlePeakRateChange = (raw: string) => {
    const val = Number(raw);
    if (Number.isNaN(val) || val < 0.05 || val > 1.5) {
      setRateError('Enter a rate between $0.05 and $1.50 per kWh.');
      return;
    }
    setRateError(null);
    onUpdateConfig({ peakRate: val });
  };

  const handleFlatRateChange = (raw: string) => {
    const val = Number(raw);
    if (Number.isNaN(val) || val < 0.05 || val > 1.2) {
      setRateError('Enter a base rate between $0.05 and $1.20 per kWh.');
      return;
    }
    setRateError(null);
    onUpdateConfig({ flatRate: val });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = scenarioName.trim();
    if (trimmed.length < 2) {
      setNameError('Name must be at least two characters.');
      return;
    }
    setNameError(null);
    onSaveScenario({
      ...config,
      id: `sc-${Date.now()}`,
      name: trimmed,
    });
    setScenarioName('');
    setStatusNote(`Saved "${trimmed}" to your local workspace.`);
  };

  const simulateTariffSync = (shouldFail: boolean) => {
    setIsSyncingTariff(true);
    setTariffError(null);
    setStatusNote(null);
    window.setTimeout(() => {
      setIsSyncingTariff(false);
      if (shouldFail) {
        setTariffError('Utility rate feed timed out. Showing last cached tariff values.');
      } else {
        onUpdateConfig({ flatRate: 0.19, peakRate: 0.44, exportRate: 0.08 });
        setStatusNote('Synced regional residential time-of-use rates.');
      }
    }, 650);
  };

  return (
    <div>
      <section className="section--compact">
        <div className="container">
          <div className="reading-measure stack-md" style={{ margin: 0 }}>
            <div className="row-wrap">
              <span className="tag-chip tag-chip--accent">Interactive workbench</span>
              <span className="tag-chip">Circuit sync: {circuitTotalKwh.toFixed(1)} kWh/day</span>
            </div>
            <h1 className="h1">System planner</h1>
            <p className="body-text">
              Adjust array capacity, roof tilt, storage reserve, and tariffs below. Charts update
              on every change without leaving the page.
            </p>
            <div className="row-wrap">
              <button
                type="button"
                className="button button--sm"
                disabled={isSyncingTariff}
                onClick={() => simulateTariffSync(false)}
              >
                {isSyncingTariff && <span className="spinner" aria-hidden="true" />}
                <span>{isSyncingTariff ? 'Syncing utility feed...' : 'Refresh utility rates'}</span>
              </button>
              <button
                type="button"
                className="button--2 button--sm"
                disabled={isSyncingTariff}
                onClick={() => simulateTariffSync(true)}
              >
                Test feed error
              </button>
              <button
                type="button"
                className="button--2 button--sm"
                onClick={() => {
                  onUpdateConfig({ dailyLoadKwh: +circuitTotalKwh.toFixed(1) });
                  setStatusNote(`Applied ${circuitTotalKwh.toFixed(1)} kWh/day from Circuit loads.`);
                }}
              >
                Use circuit sum ({circuitTotalKwh.toFixed(1)} kWh)
              </button>
            </div>

            {tariffError && (
              <div className="status-banner status-banner--error" role="alert">
                <span className="body-text">{tariffError}</span>
                <button
                  type="button"
                  className="button button--sm"
                  onClick={() => simulateTariffSync(false)}
                >
                  Retry sync
                </button>
              </div>
            )}

            {statusNote && !tariffError && (
              <div className="status-banner status-banner--success" role="status">
                <span className="body-text">{statusNote}</span>
                <button
                  type="button"
                  className="button button--sm"
                  onClick={() => setStatusNote(null)}
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section--compact" aria-busy={isSyncingTariff}>
        <div className="container">
          <div className={`grid-workbench${isSyncingTariff ? ' loading-shimmer' : ''}`}>
            {/* Left Configuration Panel */}
            <aside className="card--2 stack-md" aria-label="System parameters">
              <h2 className="h3">Hardware &amp; tariff controls</h2>

              <div className="field">
                <label className="field__label" htmlFor="array-kw-range">
                  Solar array size: {config.arrayKw.toFixed(1)} kW DC ({Math.round(config.arrayKw / 0.4)} panels)
                </label>
                <input
                  id="array-kw-range"
                  type="range"
                  min={2}
                  max={16}
                  step={0.4}
                  value={config.arrayKw}
                  className="range-control"
                  onChange={(e) => onUpdateConfig({ arrayKw: Number(e.target.value) })}
                />
                <span className="field__hint">Range: 2.0 kW to 16.0 kW DC</span>
              </div>

              <div className="field">
                <span className="field__label">Roof orientation</span>
                <div className="row-wrap" role="group" aria-label="Roof orientation">
                  {(
                    [
                      ['south', 'South 180 deg'],
                      ['east-west', 'East-West'],
                      ['flat', 'Flat 10 deg'],
                    ] as [Orientation, string][]
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      className="toggle button--sm"
                      aria-pressed={config.orientation === val}
                      onClick={() => onUpdateConfig({ orientation: val })}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <span className="field__label">Battery storage reserve</span>
                <div className="row-wrap" role="group" aria-label="Battery size">
                  {[0, 10, 13.5, 20, 27].map((kwh) => (
                    <button
                      key={kwh}
                      type="button"
                      className="toggle button--sm"
                      aria-pressed={config.batteryKwh === kwh}
                      onClick={() => onUpdateConfig({ batteryKwh: kwh })}
                    >
                      {kwh === 0 ? 'None' : `${kwh} kWh`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="daily-load-input">
                  Daily consumption (kWh / day)
                </label>
                <input
                  id="daily-load-input"
                  type="number"
                  min={4}
                  max={90}
                  step={0.5}
                  value={config.dailyLoadKwh}
                  className="input--2"
                  onChange={(e) => {
                    const v = Math.max(4, Math.min(90, Number(e.target.value) || 4));
                    onUpdateConfig({ dailyLoadKwh: v });
                  }}
                />
              </div>

              <div className="field">
                <span className="field__label">Household schedule</span>
                <div className="row-wrap" role="group" aria-label="Household schedule">
                  {(
                    [
                      ['wfh', 'Work from home'],
                      ['ev-evening', 'Evening EV'],
                      ['heat-pump', 'Heat pump'],
                    ] as [LoadProfile, string][]
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      className="toggle button--sm"
                      aria-pressed={config.loadProfile === val}
                      onClick={() => onUpdateConfig({ loadProfile: val })}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <span className="field__label">Season irradiance</span>
                <div className="row-wrap" role="group" aria-label="Season">
                  {(['summer', 'equinox', 'winter'] as SeasonPreset[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      className="toggle button--sm"
                      aria-pressed={config.season === s}
                      onClick={() => onUpdateConfig({ season: s })}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <span className="field__label">Utility tariff structure</span>
                <div className="row-wrap" role="group" aria-label="Tariff mode">
                  {(['tou', 'flat'] as TariffMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      className="toggle button--sm"
                      aria-pressed={config.tariffMode === mode}
                      onClick={() => onUpdateConfig({ tariffMode: mode })}
                    >
                      {mode === 'tou' ? 'Time-of-use' : 'Flat rate'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid-2">
                <div className="field">
                  <label className="field__label" htmlFor="flat-rate-input">
                    Base $/kWh
                  </label>
                  <input
                    id="flat-rate-input"
                    type="number"
                    step={0.01}
                    defaultValue={config.flatRate}
                    key={`flat-${config.flatRate}`}
                    className={`input--2${rateError ? ' is-error' : ''}`}
                    onBlur={(e) => handleFlatRateChange(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="peak-rate-input">
                    Peak $/kWh
                  </label>
                  <input
                    id="peak-rate-input"
                    type="number"
                    step={0.01}
                    disabled={config.tariffMode === 'flat'}
                    defaultValue={config.peakRate}
                    key={`peak-${config.peakRate}-${config.tariffMode}`}
                    className={`input--2${rateError ? ' is-error' : ''}`}
                    onBlur={(e) => handlePeakRateChange(e.target.value)}
                  />
                </div>
              </div>
              {rateError && <span className="field__error">{rateError}</span>}

              <hr className="divider" />

              <form onSubmit={handleSave} className="stack-sm">
                <div className="field">
                  <label className="field__label" htmlFor="scenario-name-input">
                    Save current setup
                  </label>
                  <input
                    id="scenario-name-input"
                    type="text"
                    placeholder="e.g. Garage South 8kW"
                    value={scenarioName}
                    onChange={(e) => {
                      setScenarioName(e.target.value);
                      if (nameError) setNameError(null);
                    }}
                    className={`input--2${nameError ? ' is-error' : ''}`}
                  />
                  {nameError && <span className="field__error">{nameError}</span>}
                </div>
                <button
                  type="submit"
                  className="button--accent"
                  disabled={scenarioName.trim().length === 0}
                >
                  Save scenario
                </button>
              </form>
            </aside>

            {/* Right Results & Charts */}
            <div className="stack-lg">
              <div className="grid-4">
                <div className="kpi-tile">
                  <span className="small-text">Daily yield</span>
                  <span className="display-stat">{sim.dailySolarKwh}</span>
                  <span className="small-text">kWh / day solar</span>
                </div>
                <div className="kpi-tile">
                  <span className="small-text">Self-powered</span>
                  <span className="display-stat">{sim.selfSufficiencyPct}%</span>
                  <span className="small-text">of {sim.dailyLoadKwh} kWh load</span>
                </div>
                <div className="kpi-tile">
                  <span className="small-text">Annual offset</span>
                  <span className="display-stat">${sim.annualSavingsUsd}</span>
                  <span className="small-text">{sim.paybackYears} yr payback</span>
                </div>
                <div className="kpi-tile">
                  <span className="small-text">Inverter target</span>
                  <span className="display-stat">{sim.recommendedInverterKw}</span>
                  <span className="small-text">kW AC (1.25 ratio)</span>
                </div>
              </div>

              <HourlyFlowChart hourly={sim.hourly} />

              <div className="grid-2">
                <RoofDiagramSvg
                  orientation={config.orientation}
                  season={config.season}
                  arrayKw={config.arrayKw}
                  peakSunHours={sim.peakSunHours}
                />
                <PaybackLedgerChart
                  systemCostUsd={sim.systemCostUsd}
                  annualSavingsUsd={sim.annualSavingsUsd}
                  paybackYears={sim.paybackYears}
                />
              </div>

              <MonthlyBalanceChart monthly={sim.monthly} />

              {/* Saved Scenarios Section with Empty State */}
              <div className="card--2 stack-md">
                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                  <div className="stack-xs">
                    <h2 className="h3">Saved scenarios ({savedScenarios.length})</h2>
                    <span className="small-text">
                      Compare saved arrays side by side or load one back into the planner.
                    </span>
                  </div>
                  {savedScenarios.length > 0 && (
                    <button
                      type="button"
                      className="button--danger button--sm"
                      onClick={onClearScenarios}
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {savedScenarios.length === 0 ? (
                  <div className="empty-state">
                    <h3 className="h3">No saved scenarios yet</h3>
                    <p className="body-text">
                      Save your current array above or restore the starter reference presets.
                    </p>
                    <button
                      type="button"
                      className="button--accent"
                      onClick={onRestoreScenarios}
                    >
                      Load starter presets
                    </button>
                  </div>
                ) : (
                  <div className="stack-sm">
                    {savedScenarios.map((sc, idx) => {
                      const scSim = simulateMicrogrid(sc);
                      const key = sc.id ?? `${sc.name}-${idx}`;
                      return (
                        <div key={key} className="card--muted">
                          <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                            <div className="stack-xs">
                              <span className="h3">{sc.name}</span>
                              <span className="small-text">
                                {sc.arrayKw} kW {sc.orientation} · {sc.batteryKwh} kWh ·{' '}
                                {scSim.selfSufficiencyPct}% self-powered · ${scSim.annualSavingsUsd}/yr
                              </span>
                            </div>
                            <div className="row-wrap">
                              <button
                                type="button"
                                className="button button--sm"
                                onClick={() => {
                                  onReplaceConfig({ ...sc });
                                  setStatusNote(`Loaded "${sc.name}" into controls.`);
                                }}
                              >
                                Load setup
                              </button>
                              <button
                                type="button"
                                className="button--danger button--sm"
                                onClick={() => onDeleteScenario(sc.id ?? sc.name)}
                                aria-label={`Delete scenario ${sc.name}`}
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {savedScenarios.length < STARTER_SCENARIOS.length && (
                      <div>
                        <button
                          type="button"
                          className="button--2 button--sm"
                          onClick={onRestoreScenarios}
                        >
                          Restore starter presets
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

