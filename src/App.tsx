import { useEffect, useMemo, useState } from 'react';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader, type RoutePath } from './components/SiteHeader';
import {
  DEFAULT_PLANNER_CONFIG,
  INITIAL_CIRCUITS,
  STARTER_SCENARIOS,
  type CircuitItem,
} from './data/catalog';
import type { PlannerConfig } from './data/solarEngine';
import { AccountPage } from './pages/AccountPage';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { LoadsPage } from './pages/LoadsPage';
import { PlannerPage } from './pages/PlannerPage';
import { SystemsPage } from './pages/SystemsPage';
import { TeamPage } from './pages/TeamPage';

const STORAGE_KEYS = {
  config: 'sunyard.activeConfig.v1',
  scenarios: 'sunyard.savedScenarios.v1',
  circuits: 'sunyard.circuits.v1',
  account: 'sunyard.accountEmail.v1',
};

const VALID_PATHS: RoutePath[] = [
  '/',
  '/planner',
  '/loads',
  '/systems',
  '/architecture',
  '/team',
  '/contact',
  '/account',
];

function parseRouteFromHashOrPath(): RoutePath {
  const hash = window.location.hash.replace(/^#/, '');
  if (VALID_PATHS.includes(hash as RoutePath)) {
    return hash as RoutePath;
  }
  const path = window.location.pathname;
  if (VALID_PATHS.includes(path as RoutePath)) {
    return path as RoutePath;
  }
  return '/';
}

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [currentPath, setCurrentPath] = useState<RoutePath>(() => parseRouteFromHashOrPath());
  const [config, setConfig] = useState<PlannerConfig>(() =>
    readStored(STORAGE_KEYS.config, DEFAULT_PLANNER_CONFIG)
  );
  const [savedScenarios, setSavedScenarios] = useState<PlannerConfig[]>(() =>
    readStored(STORAGE_KEYS.scenarios, STARTER_SCENARIOS)
  );
  const [circuits, setCircuits] = useState<CircuitItem[]>(() =>
    readStored(STORAGE_KEYS.circuits, INITIAL_CIRCUITS)
  );
  const [accountEmail, setAccountEmail] = useState<string | null>(() =>
    readStored<string | null>(STORAGE_KEYS.account, null)
  );

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.scenarios, JSON.stringify(savedScenarios));
  }, [savedScenarios]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.circuits, JSON.stringify(circuits));
  }, [circuits]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.account, JSON.stringify(accountEmail));
  }, [accountEmail]);

  useEffect(() => {
    const onHashOrPop = () => {
      setCurrentPath(parseRouteFromHashOrPath());
    };
    window.addEventListener('hashchange', onHashOrPop);
    window.addEventListener('popstate', onHashOrPop);
    return () => {
      window.removeEventListener('hashchange', onHashOrPop);
      window.removeEventListener('popstate', onHashOrPop);
    };
  }, []);

  const navigate = (path: RoutePath) => {
    setCurrentPath(path);
    window.location.hash = path === '/' ? '' : `#${path}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const circuitTotalKwh = useMemo(() => {
    return circuits
      .filter((c) => c.enabled)
      .reduce((acc, c) => acc + (c.watts * c.hoursPerDay) / 1000, 0);
  }, [circuits]);

  const updateConfig = (patch: Partial<PlannerConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const toggleCircuit = (id: string) => {
    setCircuits((prev) =>
      prev.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c))
    );
  };

  const updateCircuitHours = (id: string, delta: number) => {
    setCircuits((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              hoursPerDay: Math.max(0.5, Math.min(24, +(c.hoursPerDay + delta).toFixed(1))),
            }
          : c
      )
    );
  };

  const addCircuit = (item: Omit<CircuitItem, 'id'>) => {
    setCircuits((prev) => [{ ...item, id: `c-${Date.now()}` }, ...prev]);
  };

  const removeCircuit = (id: string) => {
    setCircuits((prev) => prev.filter((c) => c.id !== id));
  };

  const resetWorkspace = () => {
    setConfig(DEFAULT_PLANNER_CONFIG);
    setSavedScenarios(STARTER_SCENARIOS);
    setCircuits(INITIAL_CIRCUITS);
  };

  return (
    <div>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <SiteHeader
        currentPath={currentPath}
        onNavigate={navigate}
        accountEmail={accountEmail}
      />

      <main id="main-content" tabIndex={-1}>
        {currentPath === '/' && (
          <HomePage
            config={config}
            onUpdateConfig={updateConfig}
            onNavigate={navigate}
          />
        )}

        {currentPath === '/planner' && (
          <PlannerPage
            config={config}
            onUpdateConfig={updateConfig}
            onReplaceConfig={setConfig}
            savedScenarios={savedScenarios}
            onSaveScenario={(sc) => setSavedScenarios((prev) => [sc, ...prev])}
            onDeleteScenario={(id) =>
              setSavedScenarios((prev) => prev.filter((s) => (s.id ?? s.name) !== id))
            }
            onClearScenarios={() => setSavedScenarios([])}
            onRestoreScenarios={() => setSavedScenarios(STARTER_SCENARIOS)}
            circuitTotalKwh={circuitTotalKwh}
          />
        )}

        {currentPath === '/loads' && (
          <LoadsPage
            circuits={circuits}
            onToggleCircuit={toggleCircuit}
            onUpdateHours={updateCircuitHours}
            onAddCircuit={addCircuit}
            onRemoveCircuit={removeCircuit}
            onClearAll={() => setCircuits([])}
            onResetDefaults={() => setCircuits(INITIAL_CIRCUITS)}
            onApplyToPlanner={(totalKwh) => updateConfig({ dailyLoadKwh: totalKwh })}
            onNavigate={navigate}
          />
        )}

        {currentPath === '/systems' && (
          <SystemsPage
            onLoadBlueprint={(next) => setConfig(next)}
            onNavigate={navigate}
          />
        )}

        {currentPath === '/architecture' && <ArchitecturePage onNavigate={navigate} />}

        {currentPath === '/team' && <TeamPage onNavigate={navigate} />}

        {currentPath === '/contact' && <ContactPage activeConfig={config} />}

        {currentPath === '/account' && (
          <AccountPage
            accountEmail={accountEmail}
            onSignIn={setAccountEmail}
            onSignOut={() => setAccountEmail(null)}
            config={config}
            savedScenarios={savedScenarios}
            circuits={circuits}
            onResetWorkspace={resetWorkspace}
          />
        )}
      </main>

      <SiteFooter onNavigate={navigate} />
    </div>
  );
}

