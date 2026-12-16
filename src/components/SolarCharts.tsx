import { useState } from 'react';
import type { HourlyPoint, MonthlyPoint, Orientation, SeasonPreset } from '../data/solarEngine';

interface RoofDiagramProps {
  orientation: Orientation;
  season: SeasonPreset;
  arrayKw: number;
  peakSunHours: number;
}

export function RoofDiagramSvg({ orientation, season, arrayKw, peakSunHours }: RoofDiagramProps) {
  const sunPositions: Record<SeasonPreset, { cx: number; cy: number; label: string }> = {
    summer: { cx: 260, cy: 42, label: 'High solstice arc (68 deg)' },
    equinox: { cx: 225, cy: 76, label: 'Equinox balance arc (47 deg)' },
    winter: { cx: 175, cy: 112, label: 'Low winter arc (24 deg)' },
  };
  const sun = sunPositions[season];

  const panelCount = Math.max(4, Math.min(16, Math.round(arrayKw / 0.8)));

  return (
    <div className="media-frame stack-sm">
      <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
        <span className="h2">Roof geometry &amp; sun arc</span>
        <span className="tag-chip tag-chip--accent">{peakSunHours} peak sun h/day</span>
      </div>
      <svg
        viewBox="0 0 360 210"
        width="100%"
        role="img"
        aria-label={`Architectural roof schematic showing ${orientation} panel layout under ${sun.label} producing ${peakSunHours} peak sun hours`}
      >
        <rect x="0" y="0" width="360" height="210" rx="8" fill="#fdfff3" />
        {/* Sun arc guide */}
        <path
          d="M 48 148 Q 190 12 316 148"
          fill="none"
          stroke="#cab4aa"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        {/* Active Sun */}
        <circle cx={sun.cx} cy={sun.cy} r="16" fill="#a5d02f" stroke="#170d09" strokeWidth="2" />
        <line
          x1={sun.cx}
          y1={sun.cy + 18}
          x2="180"
          y2="132"
          stroke="#a5d02f"
          strokeWidth="2"
          strokeDasharray="4 4"
        />

        {/* Ground line */}
        <line x1="24" y1="184" x2="336" y2="184" stroke="#69727d" strokeWidth="2" />

        {/* House walls */}
        <rect x="86" y="132" width="188" height="52" fill="#e1d9c9" stroke="#170d09" strokeWidth="2" />

        {/* Roof silhouette changes with orientation */}
        {orientation === 'flat' ? (
          <>
            <rect x="78" y="118" width="204" height="14" fill="#8b5d4d" stroke="#170d09" strokeWidth="2" />
            {Array.from({ length: Math.min(8, panelCount) }).map((_, i) => (
              <rect
                key={i}
                x={92 + i * 22}
                y={104}
                width="16"
                height="12"
                rx="2"
                fill="#3858e9"
                stroke="#170d09"
                strokeWidth="1.5"
              />
            ))}
          </>
        ) : orientation === 'east-west' ? (
          <>
            <polygon points="72,132 180,84 288,132" fill="#8b5d4d" stroke="#170d09" strokeWidth="2" />
            <line x1="94" y1="120" x2="172" y2="86" stroke="#3858e9" strokeWidth="6" strokeLinecap="round" />
            <line x1="188" y1="86" x2="266" y2="120" stroke="#3858e9" strokeWidth="6" strokeLinecap="round" />
          </>
        ) : (
          <>
            <polygon points="72,132 152,78 288,132" fill="#8b5d4d" stroke="#170d09" strokeWidth="2" />
            {Array.from({ length: Math.min(6, Math.ceil(panelCount / 2)) }).map((_, i) => (
              <rect
                key={i}
                x={160 + i * 19}
                y={84 + i * 7.5}
                width="14"
                height="9"
                rx="2"
                fill="#3858e9"
                stroke="#fdfff3"
                strokeWidth="1.2"
              />
            ))}
          </>
        )}

        {/* Battery box mounted on side wall */}
        <rect x="242" y="142" width="22" height="34" rx="4" fill="#2f2f2f" stroke="#170d09" strokeWidth="1.5" />
        <rect x="246" y="148" width="14" height="6" rx="2" fill="#a5d02f" />
      </svg>
      <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
        <span className="small-text">{sun.label}</span>
        <span className="small-text">{arrayKw.toFixed(1)} kW DC · {orientation} pitch</span>
      </div>
    </div>
  );
}

interface HourlyFlowChartProps {
  hourly: HourlyPoint[];
}

export function HourlyFlowChart({ hourly }: HourlyFlowChartProps) {
  const [selectedHour, setSelectedHour] = useState<number>(13);
  const current = hourly[selectedHour] ?? hourly[12];
  const maxVal = Math.max(
    2.5,
    ...hourly.map((h) => Math.max(h.solarKw, h.loadKw))
  );

  const width = 640;
  const height = 220;
  const padL = 34;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const toX = (h: number) => padL + (h / 23) * plotW;
  const toY = (val: number) => padT + plotH - (val / maxVal) * plotH;

  const solarPoints = hourly.map((h) => `${toX(h.hour)},${toY(h.solarKw)}`).join(' ');
  const solarArea = `${padL},${padT + plotH} ${solarPoints} ${toX(23)},${padT + plotH}`;
  const loadPoints = hourly.map((h) => `${toX(h.hour)},${toY(h.loadKw)}`).join(' ');
  const socPoints = hourly
    .map((h) => `${toX(h.hour)},${padT + plotH - (h.batterySocPct / 100) * plotH}`)
    .join(' ');

  return (
    <div className="media-frame stack-sm">
      <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
        <div className="stack-xs">
          <h3 className="h3">24-hour energy dispatch</h3>
          <span className="small-text">
            Select an hour bar below to inspect generation, load, and battery reserve.
          </span>
        </div>
        <div className="row-wrap">
          <span className="tag-chip tag-chip--accent">Solar kW</span>
          <span className="tag-chip tag-chip--alt">Load kW</span>
          <span className="tag-chip">Battery SOC %</span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        role="img"
        aria-label="24-hour solar generation, household load, and battery state of charge line chart"
      >
        <rect x="0" y="0" width={width} height={height} rx="6" fill="#fdfff3" />

        {/* Horizontal gridlines */}
        {[0.25, 0.5, 0.75, 1].map((t) => {
          const y = padT + plotH * (1 - t);
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#e1d9c9" strokeWidth="1" />
              <text x="4" y={y + 4} fill="#6b6b6b" fontSize="10" fontFamily="JetBrains Mono, monospace">
                {(maxVal * t).toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Solar fill & curve */}
        <polygon points={solarArea} fill="#a5d02f" fillOpacity="0.35" />
        <polyline points={solarPoints} fill="none" stroke="#170d09" strokeWidth="2.5" strokeLinejoin="round" />

        {/* Battery SOC dashed brown line */}
        <polyline
          points={socPoints}
          fill="none"
          stroke="#8b5d4d"
          strokeWidth="2"
          strokeDasharray="6 4"
        />

        {/* Load curve */}
        <polyline points={loadPoints} fill="none" stroke="#3858e9" strokeWidth="2.5" strokeLinejoin="round" />

        {/* Active hour vertical cursor */}
        <line
          x1={toX(current.hour)}
          y1={padT}
          x2={toX(current.hour)}
          y2={padT + plotH}
          stroke="#cc3366"
          strokeWidth="2"
        />
        <circle cx={toX(current.hour)} cy={toY(current.solarKw)} r="5" fill="#a5d02f" stroke="#170d09" strokeWidth="2" />
        <circle cx={toX(current.hour)} cy={toY(current.loadKw)} r="5" fill="#3858e9" stroke="#ffffff" strokeWidth="2" />

        {/* Hour axis ticks */}
        {[0, 4, 8, 12, 16, 20, 23].map((hr) => (
          <text
            key={hr}
            x={toX(hr)}
            y={height - 8}
            textAnchor="middle"
            fill="#170d09"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            {String(hr).padStart(2, '0')}h
          </text>
        ))}
      </svg>

      {/* Accessible hour selector pills (4-hour intervals + peak inspection) */}
      <div className="row-wrap" role="group" aria-label="Inspect dispatch hour">
        {[6, 9, 12, 13, 15, 18, 20, 22].map((hr) => (
          <button
            key={hr}
            type="button"
            className="toggle button--sm"
            aria-pressed={selectedHour === hr}
            onClick={() => setSelectedHour(hr)}
          >
            {String(hr).padStart(2, '0')}:00
          </button>
        ))}
      </div>

      <div className="grid-4">
        <div className="kpi-tile">
          <span className="small-text">Selected hour</span>
          <span className="h3">{current.label}</span>
        </div>
        <div className="kpi-tile">
          <span className="small-text">Solar harvest</span>
          <span className="h3">{current.solarKw.toFixed(2)} kW</span>
        </div>
        <div className="kpi-tile">
          <span className="small-text">Circuit draw</span>
          <span className="h3">{current.loadKw.toFixed(2)} kW</span>
        </div>
        <div className="kpi-tile">
          <span className="small-text">Battery reserve</span>
          <span className="h3">{current.batterySocPct}%</span>
        </div>
      </div>
    </div>
  );
}

interface MonthlyBalanceChartProps {
  monthly: MonthlyPoint[];
}

export function MonthlyBalanceChart({ monthly }: MonthlyBalanceChartProps) {
  const maxKwh = Math.max(200, ...monthly.map((m) => Math.max(m.solarKwh, m.loadKwh)));
  const width = 640;
  const height = 190;
  const padL = 38;
  const padB = 26;
  const padT = 14;
  const plotH = height - padB - padT;
  const stepW = (width - padL - 12) / monthly.length;

  return (
    <div className="media-frame stack-sm">
      <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
        <h3 className="h3">12-month solar yield vs load</h3>
        <div className="row-wrap">
          <span className="tag-chip tag-chip--accent">Solar kWh</span>
          <span className="tag-chip">Load kWh</span>
        </div>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        role="img"
        aria-label="Twelve-month bar comparison of solar electricity produced versus household kilowatt-hours consumed"
      >
        <rect x="0" y="0" width={width} height={height} rx="6" fill="#fdfff3" />
        {monthly.map((m, idx) => {
          const x = padL + idx * stepW;
          const solarH = (m.solarKwh / maxKwh) * plotH;
          const loadH = (m.loadKwh / maxKwh) * plotH;
          return (
            <g key={m.month}>
              <rect
                x={x + 4}
                y={padT + plotH - solarH}
                width={Math.max(8, stepW * 0.36)}
                height={solarH}
                rx="2"
                fill="#a5d02f"
                stroke="#170d09"
                strokeWidth="1"
              />
              <rect
                x={x + 6 + Math.max(8, stepW * 0.36)}
                y={padT + plotH - loadH}
                width={Math.max(8, stepW * 0.36)}
                height={loadH}
                rx="2"
                fill="#8b5d4d"
              />
              <text
                x={x + stepW * 0.45}
                y={height - 8}
                textAnchor="middle"
                fontSize="10"
                fill="#170d09"
                fontFamily="JetBrains Mono, monospace"
              >
                {m.month}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

interface PaybackLedgerChartProps {
  systemCostUsd: number;
  annualSavingsUsd: number;
  paybackYears: number;
}

export function PaybackLedgerChart({
  systemCostUsd,
  annualSavingsUsd,
  paybackYears,
}: PaybackLedgerChartProps) {
  const years = Array.from({ length: 13 }, (_, y) => ({
    year: y,
    net: y * annualSavingsUsd - systemCostUsd,
  }));

  const maxAbs = Math.max(systemCostUsd, Math.abs(years[years.length - 1].net), 5000);
  const width = 460;
  const height = 200;
  const zeroY = height / 2;

  return (
    <div className="media-frame stack-sm">
      <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
        <h3 className="h3">12-year net ledger</h3>
        <span className="tag-chip tag-chip--accent">Break-even ~{paybackYears} yrs</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        role="img"
        aria-label={`Twelve-year payback bar chart showing break-even at approximately ${paybackYears} years`}
      >
        <rect x="0" y="0" width={width} height={height} rx="6" fill="#fdfff3" />
        <line x1="20" y1={zeroY} x2={width - 20} y2={zeroY} stroke="#170d09" strokeWidth="1.5" />
        {years.map((item, idx) => {
          const barW = 22;
          const x = 24 + idx * 32;
          const barH = Math.min(zeroY - 22, (Math.abs(item.net) / maxAbs) * (zeroY - 24));
          const isPositive = item.net >= 0;
          return (
            <g key={item.year}>
              <rect
                x={x}
                y={isPositive ? zeroY - barH : zeroY}
                width={barW}
                height={Math.max(4, barH)}
                rx="2"
                fill={isPositive ? '#a5d02f' : '#e6c9c9'}
                stroke={isPositive ? '#170d09' : '#cc3366'}
                strokeWidth="1"
              />
              <text
                x={x + barW / 2}
                y={height - 6}
                textAnchor="middle"
                fontSize="10"
                fill="#170d09"
                fontFamily="JetBrains Mono, monospace"
              >
                Y{item.year}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
        <span className="small-text">Est. hardware: ${systemCostUsd.toLocaleString()}</span>
        <span className="small-text">Annual offset: ${annualSavingsUsd.toLocaleString()}/yr</span>
      </div>
    </div>
  );
}

export function BlueprintSchematic({
  kind,
  title,
}: {
  kind: 'rowhouse' | 'heatpump' | 'studio' | 'workshop';
  title: string;
}) {
  const accentFill =
    kind === 'rowhouse'
      ? '#a5d02f'
      : kind === 'heatpump'
        ? '#3858e9'
        : kind === 'studio'
          ? '#8b5d4d'
          : '#cc3366';

  return (
    <div className="media-frame">
      <svg
        viewBox="0 0 360 190"
        width="100%"
        role="img"
        aria-label={`${title} electrical block schematic`}
      >
        <rect x="0" y="0" width="360" height="190" rx="6" fill="#fdfff3" />
        {/* PV Array block */}
        <rect x="22" y="34" width="92" height="54" rx="6" fill="#3858e9" stroke="#170d09" strokeWidth="2" />
        <text x="68" y="65" textAnchor="middle" fill="#ffffff" fontSize="11" fontFamily="Space Grotesk, sans-serif">
          PV ARRAY
        </text>
        {/* Inverter hub */}
        <rect x="142" y="68" width="76" height="54" rx="6" fill={accentFill} stroke="#170d09" strokeWidth="2" />
        <text
          x="180"
          y="99"
          textAnchor="middle"
          fill={kind === 'rowhouse' ? '#111111' : '#ffffff'}
          fontSize="11"
          fontFamily="Space Grotesk, sans-serif"
        >
          INVERTER
        </text>
        {/* LFP Storage */}
        <rect x="22" y="112" width="92" height="48" rx="6" fill="#e1d9c9" stroke="#170d09" strokeWidth="2" />
        <text x="68" y="140" textAnchor="middle" fill="#170d09" fontSize="11" fontFamily="Space Grotesk, sans-serif">
          LFP PACK
        </text>
        {/* Main Load Panel */}
        <rect x="246" y="68" width="92" height="54" rx="6" fill="#8b5d4d" stroke="#170d09" strokeWidth="2" />
        <text x="292" y="99" textAnchor="middle" fill="#fdfff3" fontSize="11" fontFamily="Space Grotesk, sans-serif">
          CIRCUITS
        </text>
        {/* Wiring paths */}
        <path d="M114 61 H142" stroke="#170d09" strokeWidth="2" />
        <path d="M114 136 H142" stroke="#170d09" strokeWidth="2" />
        <path d="M218 95 H246" stroke="#170d09" strokeWidth="2" />
      </svg>
    </div>
  );
}

