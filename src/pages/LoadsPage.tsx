import { useMemo, useState } from 'react';
import type { CircuitItem } from '../data/catalog';
import type { RoutePath } from '../components/SiteHeader';

interface LoadsPageProps {
  circuits: CircuitItem[];
  onToggleCircuit: (id: string) => void;
  onUpdateHours: (id: string, delta: number) => void;
  onAddCircuit: (item: Omit<CircuitItem, 'id'>) => void;
  onRemoveCircuit: (id: string) => void;
  onClearAll: () => void;
  onResetDefaults: () => void;
  onApplyToPlanner: (totalKwh: number) => void;
  onNavigate: (path: RoutePath) => void;
}

const CATEGORIES: ('All' | CircuitItem['category'])[] = [
  'All',
  'Climate',
  'Kitchen',
  'Workshop',
  'EV & Mobility',
];

export function LoadsPage({
  circuits,
  onToggleCircuit,
  onUpdateHours,
  onAddCircuit,
  onRemoveCircuit,
  onClearAll,
  onResetDefaults,
  onApplyToPlanner,
  onNavigate,
}: LoadsPageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | CircuitItem['category']>('All');

  // Add circuit form state
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<CircuitItem['category']>('Workshop');
  const [newWatts, setNewWatts] = useState('650');
  const [newHours, setNewHours] = useState('2.5');
  const [formError, setFormError] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return circuits.filter((c) => {
      const catOk = category === 'All' || c.category === category;
      const queryOk = q.length === 0 || c.name.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [circuits, search, category]);

  const summary = useMemo(() => {
    const active = circuits.filter((c) => c.enabled);
    const totalKwh = active.reduce((acc, c) => acc + (c.watts * c.hoursPerDay) / 1000, 0);
    const peakKw = active.reduce((acc, c) => acc + (c.watts * c.surgeMultiplier) / 1000, 0);
    return {
      activeCount: active.length,
      totalKwh: +totalKwh.toFixed(1),
      peakSurgeKw: +peakKw.toFixed(1),
      recommendedInverterKw: Math.max(3.8, +(peakKw * 0.65).toFixed(1)),
    };
  }, [circuits]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    const wattsNum = Number(newWatts);
    const hoursNum = Number(newHours);

    if (trimmed.length < 2) {
      setFormError('Enter a circuit name with at least two characters.');
      return;
    }
    if (Number.isNaN(wattsNum) || wattsNum < 10 || wattsNum > 15000) {
      setFormError('Wattage must sit between 10 W and 15,000 W.');
      return;
    }
    if (Number.isNaN(hoursNum) || hoursNum < 0.2 || hoursNum > 24) {
      setFormError('Daily runtime must sit between 0.2 and 24 hours.');
      return;
    }

    setFormError(null);
    onAddCircuit({
      name: trimmed,
      category: newCategory,
      watts: Math.round(wattsNum),
      hoursPerDay: +hoursNum.toFixed(1),
      enabled: true,
      surgeMultiplier: newCategory === 'Workshop' ? 1.8 : 1.2,
    });
    setNewName('');
    setSyncMessage(`Added "${trimmed}" to your circuit inventory.`);
  };

  return (
    <div>
      <section className="section--compact">
        <div className="container">
          <div className="reading-measure stack-md" style={{ margin: 0 }}>
            <div className="row-wrap">
              <span className="tag-chip tag-chip--accent">Load audit</span>
              <span className="tag-chip">{summary.activeCount} active circuits</span>
            </div>
            <h1 className="h1">Circuit loads</h1>
            <p className="body-text">
              Toggle appliances on or off and adjust daily hours. Send the measured total directly
              into your solar planner.
            </p>
            {syncMessage && (
              <div className="status-banner status-banner--success" role="status">
                <span className="body-text">{syncMessage}</span>
                <button
                  type="button"
                  className="button button--sm"
                  onClick={() => onNavigate('/planner')}
                >
                  Open planner
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section--compact">
        <div className="container">
          <div className="grid-workbench">
            {/* Left Summary + Add Circuit Card */}
            <aside className="stack-lg">
              <div className="card--2 stack-md">
                <h2 className="h3">Measured panel load</h2>
                <div className="stack-sm">
                  <div className="kpi-tile">
                    <span className="small-text">Total daily energy</span>
                    <span className="display-stat">{summary.totalKwh}</span>
                    <span className="small-text">kWh / day</span>
                  </div>
                  <div className="grid-2">
                    <div className="kpi-tile">
                      <span className="small-text">Surge ceiling</span>
                      <span className="h3">{summary.peakSurgeKw} kW</span>
                    </div>
                    <div className="kpi-tile">
                      <span className="small-text">Inverter floor</span>
                      <span className="h3">{summary.recommendedInverterKw} kW</span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="button--accent"
                  disabled={summary.totalKwh === 0}
                  onClick={() => {
                    onApplyToPlanner(Math.max(4, summary.totalKwh));
                    setSyncMessage(
                      `Updated planner daily consumption to ${Math.max(4, summary.totalKwh)} kWh.`
                    );
                  }}
                >
                  Apply {summary.totalKwh} kWh to planner
                </button>
              </div>

              {/* Add Circuit Form on Surface Card (.card--3 + .input) */}
              <form onSubmit={handleAddSubmit} className="card--3 stack-md" noValidate>
                <h2 className="h3">Add custom circuit</h2>

                <div className="field">
                  <label className="field__label" htmlFor="circuit-name">
                    Appliance or circuit name
                  </label>
                  <input
                    id="circuit-name"
                    type="text"
                    placeholder="e.g. Ceramic kiln"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className={`input${formError ? ' is-error' : ''}`}
                  />
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="circuit-cat">
                    Category
                  </label>
                  <select
                    id="circuit-cat"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as CircuitItem['category'])}
                    className="input"
                  >
                    <option value="Climate">Climate</option>
                    <option value="Kitchen">Kitchen</option>
                    <option value="Workshop">Workshop</option>
                    <option value="EV & Mobility">EV &amp; Mobility</option>
                  </select>
                </div>

                <div className="grid-2">
                  <div className="field">
                    <label className="field__label" htmlFor="circuit-watts">
                      Watts (W)
                    </label>
                    <input
                      id="circuit-watts"
                      type="number"
                      value={newWatts}
                      onChange={(e) => setNewWatts(e.target.value)}
                      className="input"
                    />
                  </div>
                  <div className="field">
                    <label className="field__label" htmlFor="circuit-hours">
                      Hours / day
                    </label>
                    <input
                      id="circuit-hours"
                      type="number"
                      step={0.5}
                      value={newHours}
                      onChange={(e) => setNewHours(e.target.value)}
                      className="input"
                    />
                  </div>
                </div>

                {formError && (
                  <div className="status-banner status-banner--error" role="alert">
                    <span className="small-text">{formError}</span>
                  </div>
                )}

                <button type="submit" className="button--accent">
                  Add circuit
                </button>
              </form>
            </aside>

            {/* Right Circuit Inventory */}
            <div className="stack-md">
              <div className="card--2 stack-md">
                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                  <div className="field" style={{ flex: '1 1 220px' }}>
                    <label className="field__label" htmlFor="circuit-search">
                      Filter circuits
                    </label>
                    <input
                      id="circuit-search"
                      type="search"
                      placeholder="Search appliances..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="input--2"
                    />
                  </div>
                  <div className="row-wrap">
                    <button
                      type="button"
                      className="button--2 button--sm"
                      onClick={onResetDefaults}
                    >
                      Reset defaults
                    </button>
                    {circuits.length > 0 && (
                      <button
                        type="button"
                        className="button--danger button--sm"
                        onClick={onClearAll}
                      >
                        Clear list
                      </button>
                    )}
                  </div>
                </div>

                <div className="row-wrap" role="group" aria-label="Filter by circuit category">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className="toggle button--sm"
                      aria-pressed={category === cat}
                      onClick={() => setCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {circuits.length === 0 ? (
                <div className="empty-state">
                  <h3 className="h3">Your circuit list is empty</h3>
                  <p className="body-text">
                    Add a custom circuit on the left or restore the residential starter set.
                  </p>
                  <button
                    type="button"
                    className="button--accent"
                    onClick={onResetDefaults}
                  >
                    Restore starter circuits
                  </button>
                </div>
              ) : filtered.length === 0 ? (
                <div className="empty-state">
                  <h3 className="h3">No circuits match "{search || category}"</h3>
                  <p className="body-text">
                    Clear your search text or switch back to all categories.
                  </p>
                  <button
                    type="button"
                    className="button--2"
                    onClick={() => {
                      setSearch('');
                      setCategory('All');
                    }}
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <div className="stack-sm">
                  {filtered.map((item) => {
                    const dailyKwh = ((item.watts * item.hoursPerDay) / 1000).toFixed(2);
                    return (
                      <div key={item.id} className="card--2">
                        <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                          <div className="stack-xs">
                            <div className="row-wrap">
                              <span className="h3">{item.name}</span>
                              <span className="tag-chip">{item.category}</span>
                              {item.surgeMultiplier >= 1.8 && (
                                <span className="tag-chip tag-chip--danger">
                                  {item.surgeMultiplier}x surge
                                </span>
                              )}
                            </div>
                            <span className="small-text">
                              {item.watts} W draw · {item.hoursPerDay} h/day ·{' '}
                              {item.enabled ? `${dailyKwh} kWh active` : 'Muted (0.00 kWh)'}
                            </span>
                          </div>

                          <div className="row-wrap">
                            <button
                              type="button"
                              className="button button--sm"
                              onClick={() => onUpdateHours(item.id, -0.5)}
                              disabled={item.hoursPerDay <= 0.5}
                              aria-label={`Decrease daily hours for ${item.name}`}
                            >
                              -0.5h
                            </button>
                            <button
                              type="button"
                              className="button button--sm"
                              onClick={() => onUpdateHours(item.id, 0.5)}
                              disabled={item.hoursPerDay >= 24}
                              aria-label={`Increase daily hours for ${item.name}`}
                            >
                              +0.5h
                            </button>
                            <button
                              type="button"
                              role="switch"
                              aria-checked={item.enabled}
                              className="toggle--2"
                              onClick={() => onToggleCircuit(item.id)}
                            >
                              {item.enabled ? 'On' : 'Off'}
                            </button>
                            <button
                              type="button"
                              className="button--danger button--sm"
                              onClick={() => onRemoveCircuit(item.id)}
                              aria-label={`Remove ${item.name}`}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

