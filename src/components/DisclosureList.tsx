import { useState } from 'react';
import type { FaqItem } from '../data/catalog';

interface DisclosureListProps {
  items: FaqItem[];
  variant?: 'light' | 'surface';
}

export function DisclosureList({ items, variant = 'light' }: DisclosureListProps) {
  const [openIds, setOpenIds] = useState<string[]>(items.length > 0 ? [items[0].id] : []);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const buttonClass = variant === 'surface' ? 'disclosure--2' : 'disclosure';

  return (
    <div className="stack-xs">
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        const panelId = `panel-${item.id}`;
        return (
          <div key={item.id} className="disclosure-item">
            <button
              type="button"
              className={buttonClass}
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggleItem(item.id)}
            >
              <span>{item.question}</span>
              <svg
                className="disclosure__chevron"
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M5 8L10 13L15 8"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            {isOpen && (
              <div id={panelId} className="disclosure__panel">
                <p className="body-text">{item.answer}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

