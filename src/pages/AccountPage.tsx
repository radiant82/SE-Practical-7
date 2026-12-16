import { useState } from 'react';
import type { CircuitItem } from '../data/catalog';
import type { PlannerConfig } from '../data/solarEngine';

interface AccountPageProps {
  accountEmail: string | null;
  onSignIn: (email: string) => void;
  onSignOut: () => void;
  config: PlannerConfig;
  savedScenarios: PlannerConfig[];
  circuits: CircuitItem[];
  onResetWorkspace: () => void;
}

export function AccountPage({
  accountEmail,
  onSignIn,
  onSignOut,
  config,
  savedScenarios,
  circuits,
  onResetWorkspace,
}: AccountPageProps) {
  const [email, setEmail] = useState('');
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address for your workspace profile.');
      return;
    }
    if (passcode.trim().length < 6) {
      setError('Workspace passcode must be at least six characters.');
      return;
    }
    setError(null);
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      onSignIn(email.trim());
      setPasscode('');
    }, 600);
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      activeConfig: config,
      savedScenarios,
      circuits,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sunyard-workspace.json';
    a.click();
    URL.revokeObjectURL(url);
    setExportNotice('Downloaded sunyard-workspace.json backup.');
  };

  return (
    <div>
      {/* Pattern: /wp-login.php -> hero + workspace card */}
      <section className="section">
        <div className="container">
          <div className="reading-measure stack-lg">
            <div className="stack-md">
              <span className="tag-chip tag-chip--alt">Workspace portal</span>
              <h1 className="h1">
                {accountEmail ? 'Workspace active.' : 'Sign in to label your backups.'}
              </h1>
              <p className="body-text">
                Everything runs locally in your browser. Signing in tags exported system files
                with your project email without uploading data anywhere.
              </p>
            </div>

            {!accountEmail ? (
              <form onSubmit={handleSignIn} className="card--2 stack-md" noValidate>
                <h2 className="h3">Open local workspace</h2>

                {error && (
                  <div className="status-banner status-banner--error" role="alert">
                    <span className="body-text">{error}</span>
                  </div>
                )}

                <div className="field">
                  <label className="field__label" htmlFor="ws-email">
                    Project email
                  </label>
                  <input
                    id="ws-email"
                    type="email"
                    placeholder="studio@example.org"
                    value={email}
                    disabled={loading}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`input--2${error ? ' is-error' : ''}`}
                  />
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="ws-passcode">
                    Local passcode (min 6 characters)
                  </label>
                  <input
                    id="ws-passcode"
                    type="password"
                    placeholder="Enter passcode"
                    value={passcode}
                    disabled={loading}
                    onChange={(e) => setPasscode(e.target.value)}
                    className={`input--2${error ? ' is-error' : ''}`}
                  />
                </div>

                <div className="row-wrap">
                  <button type="submit" className="button--accent" disabled={loading}>
                    {loading && <span className="spinner" aria-hidden="true" />}
                    <span>{loading ? 'Unlocking...' : 'Open workspace'}</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="card--2 stack-md">
                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                  <div className="stack-xs">
                    <span className="small-text">Signed in locally as</span>
                    <span className="h3">{accountEmail}</span>
                  </div>
                  <button type="button" className="button--2 button--sm" onClick={onSignOut}>
                    Sign out
                  </button>
                </div>

                <div className="grid-3">
                  <div className="kpi-tile">
                    <span className="small-text">Active array</span>
                    <span className="h3">{config.arrayKw} kW</span>
                  </div>
                  <div className="kpi-tile">
                    <span className="small-text">Saved scenarios</span>
                    <span className="h3">{savedScenarios.length}</span>
                  </div>
                  <div className="kpi-tile">
                    <span className="small-text">Tracked circuits</span>
                    <span className="h3">{circuits.length}</span>
                  </div>
                </div>

                {exportNotice && (
                  <div className="status-banner status-banner--success" role="status">
                    <span className="body-text">{exportNotice}</span>
                  </div>
                )}

                <div className="row-wrap">
                  <button type="button" className="button--accent" onClick={handleExportJson}>
                    Export JSON backup
                  </button>
                  <button
                    type="button"
                    className="button--danger"
                    onClick={() => {
                      onResetWorkspace();
                      setExportNotice('Reset scenarios and circuits to starter defaults.');
                    }}
                  >
                    Reset workspace data
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

