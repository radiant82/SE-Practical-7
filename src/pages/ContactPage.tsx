import { useMemo, useState } from 'react';
import { DisclosureList } from '../components/DisclosureList';
import { FAQ_ITEMS } from '../data/catalog';
import type { PlannerConfig } from '../data/solarEngine';

interface ContactPageProps {
  activeConfig: PlannerConfig;
}

export function ContactPage({ activeConfig }: ContactPageProps) {
  const [faqQuery, setFaqQuery] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [includeCurrentPlan, setIncludeCurrentPlan] = useState(true);
  const [errors, setErrors] = useState<{ name?: string; email?: string; notes?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return FAQ_ITEMS;
    return FAQ_ITEMS.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    );
  }, [faqQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; email?: string; notes?: string } = {};

    if (name.trim().length < 2) {
      nextErrors.name = 'Please enter your name (at least two characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid reply email address.';
    }
    if (notes.trim().length < 10) {
      nextErrors.notes = 'Describe your roof or circuit question in at least ten characters.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    window.setTimeout(() => {
      setSubmitting(false);
      setSubmittedRef(`REV-${Math.floor(1000 + Math.random() * 9000)}`);
      setName('');
      setEmail('');
      setNotes('');
    }, 684);
  };

  return (
    <div>
      <section className="section">
        <div className="container">
          <div className="reading-measure stack-md">
            <span className="tag-chip tag-chip--accent">Support &amp; FAQ</span>
            <h1 className="h1">Questions, assumptions, and roof reviews.</h1>
            <p className="body-text">
              Search the modeling reference below or send your active Sunyard layout for a sanity
              check by our team.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="section--compact">
        <div className="container">
          <div className="reading-measure stack-md">
            <div className="field">
              <label className="field__label" htmlFor="faq-search-input">
                Search frequently asked questions
              </label>
              <input
                id="faq-search-input"
                type="search"
                placeholder="Search inverter ratio, LFP, tariffs..."
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
                className="input--2"
              />
            </div>

            {filteredFaqs.length === 0 ? (
              <div className="empty-state">
                <h2 className="h3">No matching FAQ entries</h2>
                <p className="body-text">
                  Try another keyword or ask your question directly in the review form below.
                </p>
                <button
                  type="button"
                  className="button--2"
                  onClick={() => setFaqQuery('')}
                >
                  Show all questions
                </button>
              </div>
            ) : (
              <DisclosureList items={filteredFaqs} />
            )}
          </div>
        </div>
      </section>

      {/* Validated Form Section (.card--3 + .input + .input--3) */}
      <section className="section">
        <div className="container">
          <div className="reading-measure">
            <form onSubmit={handleSubmit} className="card--3 stack-md" noValidate>
              <span className="tag-chip tag-chip--accent">Site assessment request</span>
              <h2 className="h3">Send your layout for an engineering review</h2>
              <p className="body-text">
                Share shading notes, roof rafters, or electric panel amperage. We respond within
                two business days.
              </p>

              {submittedRef && (
                <div className="status-banner status-banner--success" role="status">
                  <span className="body-text">
                    Request logged under ticket {submittedRef}. A confirmation copy is queued.
                  </span>
                  <button
                    type="button"
                    className="button button--sm"
                    onClick={() => setSubmittedRef(null)}
                  >
                    New message
                  </button>
                </div>
              )}

              <div className="field">
                <label className="field__label" htmlFor="contact-name">
                  Your name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  placeholder="Alex Mercer"
                  value={name}
                  disabled={submitting}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                  }}
                  className={`input${errors.name ? ' is-error' : ''}`}
                />
                {errors.name && (
                  <span className="status-banner status-banner--error small-text">{errors.name}</span>
                )}
              </div>

              <div className="field">
                <label className="field__label" htmlFor="contact-email">
                  Reply email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  placeholder="alex@example.org"
                  value={email}
                  disabled={submitting}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                  }}
                  className={`input${errors.email ? ' is-error' : ''}`}
                />
                {errors.email && (
                  <span className="status-banner status-banner--error small-text">{errors.email}</span>
                )}
              </div>

              <div className="field">
                <label className="field__label" htmlFor="contact-notes">
                  Roof &amp; electrical notes
                </label>
                <textarea
                  id="contact-notes"
                  placeholder="Describe roof shading, panel service amps (e.g. 200A), or planned heat pumps..."
                  value={notes}
                  disabled={submitting}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    if (errors.notes) setErrors((p) => ({ ...p, notes: undefined }));
                  }}
                  className={`input--3${errors.notes ? ' is-error' : ''}`}
                />
                {errors.notes && (
                  <span className="status-banner status-banner--error small-text">{errors.notes}</span>
                )}
              </div>

              <div className="row-wrap">
                <button
                  type="button"
                  role="switch"
                  aria-checked={includeCurrentPlan}
                  className="toggle--2"
                  disabled={submitting}
                  onClick={() => setIncludeCurrentPlan((prev) => !prev)}
                >
                  {includeCurrentPlan ? 'Attached' : 'Excluded'}
                </button>
                <span className="small-text">
                  Attach active planner snapshot ({activeConfig.arrayKw} kW · {activeConfig.batteryKwh} kWh)
                </span>
              </div>

              <div className="row-wrap">
                <button type="submit" className="button--accent" disabled={submitting}>
                  {submitting && <span className="spinner" aria-hidden="true" />}
                  <span>{submitting ? 'Sending request...' : 'Send review request'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

