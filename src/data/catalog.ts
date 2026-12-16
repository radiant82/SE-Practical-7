import type { PlannerConfig } from './solarEngine';

export interface CircuitItem {
  id: string;
  name: string;
  category: 'Climate' | 'Kitchen' | 'Workshop' | 'EV & Mobility';
  watts: number;
  hoursPerDay: number;
  enabled: boolean;
  surgeMultiplier: number;
}

export interface SystemBlueprint {
  id: string;
  title: string;
  tag: string;
  summary: string;
  specs: string[];
  visualKind: 'rowhouse' | 'heatpump' | 'studio' | 'workshop';
  config: PlannerConfig;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  focus: string;
  bio: string;
  badgeCode: string;
}

export const DEFAULT_PLANNER_CONFIG: PlannerConfig = {
  name: 'South Roof Baseline',
  arrayKw: 6.4,
  orientation: 'south',
  batteryKwh: 13.5,
  dailyLoadKwh: 21.4,
  loadProfile: 'wfh',
  season: 'equinox',
  tariffMode: 'tou',
  flatRate: 0.18,
  peakRate: 0.42,
  exportRate: 0.08,
};

export const STARTER_SCENARIOS: PlannerConfig[] = [
  DEFAULT_PLANNER_CONFIG,
  {
    id: 'preset-ev',
    name: 'Evening EV + East-West',
    arrayKw: 8.8,
    orientation: 'east-west',
    batteryKwh: 20,
    dailyLoadKwh: 32.0,
    loadProfile: 'ev-evening',
    season: 'summer',
    tariffMode: 'tou',
    flatRate: 0.19,
    peakRate: 0.46,
    exportRate: 0.07,
  },
];

export const INITIAL_CIRCUITS: CircuitItem[] = [
  {
    id: 'c-1',
    name: 'Air-source heat pump',
    category: 'Climate',
    watts: 1450,
    hoursPerDay: 5.5,
    enabled: true,
    surgeMultiplier: 1.8,
  },
  {
    id: 'c-2',
    name: 'Induction range & oven',
    category: 'Kitchen',
    watts: 2200,
    hoursPerDay: 1.2,
    enabled: true,
    surgeMultiplier: 1.2,
  },
  {
    id: 'c-3',
    name: 'Inverter refrigerator',
    category: 'Kitchen',
    watts: 140,
    hoursPerDay: 14.0,
    enabled: true,
    surgeMultiplier: 1.5,
  },
  {
    id: 'c-4',
    name: 'Studio workstation & monitors',
    category: 'Workshop',
    watts: 320,
    hoursPerDay: 8.0,
    enabled: true,
    surgeMultiplier: 1.1,
  },
  {
    id: 'c-5',
    name: 'Level 2 EV commuter charge',
    category: 'EV & Mobility',
    watts: 3600,
    hoursPerDay: 2.0,
    enabled: true,
    surgeMultiplier: 1.0,
  },
  {
    id: 'c-6',
    name: 'Table saw & dust extractor',
    category: 'Workshop',
    watts: 1850,
    hoursPerDay: 0.8,
    enabled: false,
    surgeMultiplier: 2.4,
  },
  {
    id: 'c-7',
    name: 'Heat-pump water heater',
    category: 'Climate',
    watts: 550,
    hoursPerDay: 4.0,
    enabled: true,
    surgeMultiplier: 1.4,
  },
];

export const SYSTEM_BLUEPRINTS: SystemBlueprint[] = [
  {
    id: 'bp-rowhouse',
    title: 'Urban rowhouse array',
    tag: '4.8 kW · 10 kWh LFP',
    summary:
      'Compact twelve-panel roof layout built for narrow city gables and high evening tariff peaks.',
    specs: ['12 × 400 W monocrystalline modules', '3.8 kW hybrid string inverter', '10 kWh floor-mounted LFP pack'],
    visualKind: 'rowhouse',
    config: {
      name: 'Urban Rowhouse',
      arrayKw: 4.8,
      orientation: 'south',
      batteryKwh: 10,
      dailyLoadKwh: 14.8,
      loadProfile: 'wfh',
      season: 'equinox',
      tariffMode: 'tou',
      flatRate: 0.21,
      peakRate: 0.48,
      exportRate: 0.08,
    },
  },
  {
    id: 'bp-heatpump',
    title: 'All-electric thermal home',
    tag: '9.6 kW · 20 kWh LFP',
    summary:
      'Sized for dual-zone heat pumps and induction cooking without winter comfort drops.',
    specs: ['24 × 400 W split-orientation array', '7.6 kW multi-MPPT inverter', '20 kWh modular reserve bank'],
    visualKind: 'heatpump',
    config: {
      name: 'Thermal Home',
      arrayKw: 9.6,
      orientation: 'east-west',
      batteryKwh: 20,
      dailyLoadKwh: 29.5,
      loadProfile: 'heat-pump',
      season: 'winter',
      tariffMode: 'tou',
      flatRate: 0.17,
      peakRate: 0.39,
      exportRate: 0.09,
    },
  },
  {
    id: 'bp-studio',
    title: 'Off-grid studio cabin',
    tag: '6.4 kW · 27 kWh LFP',
    summary:
      'Three-day battery autonomy designed for remote studios with zero grid interconnect fees.',
    specs: ['16 × 400 W south-tilted rack', '5.0 kW off-grid forming inverter', '27 kWh triple-stack LFP storage'],
    visualKind: 'studio',
    config: {
      name: 'Studio Cabin',
      arrayKw: 6.4,
      orientation: 'south',
      batteryKwh: 27,
      dailyLoadKwh: 12.2,
      loadProfile: 'wfh',
      season: 'equinox',
      tariffMode: 'flat',
      flatRate: 0.26,
      peakRate: 0.26,
      exportRate: 0.0,
    },
  },
  {
    id: 'bp-workshop',
    title: 'Maker workshop & EV bay',
    tag: '12.8 kW · 27 kWh LFP',
    summary:
      'High-surge inverter capacity handling inductive shop motors and overnight vehicle top-offs.',
    specs: ['32 × 400 W low-pitch roof array', '10.0 kW dual-MPPT surge inverter', '27 kWh buffered DC storage'],
    visualKind: 'workshop',
    config: {
      name: 'Workshop + EV',
      arrayKw: 12.8,
      orientation: 'flat',
      batteryKwh: 27,
      dailyLoadKwh: 36.4,
      loadProfile: 'ev-evening',
      season: 'summer',
      tariffMode: 'tou',
      flatRate: 0.18,
      peakRate: 0.44,
      exportRate: 0.06,
    },
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Modeling',
    question: 'Why does Sunyard default to a 1.25 DC-to-AC inverter ratio?',
    answer:
      'Solar arrays rarely hit nameplate output outside crisp spring noon hours. Sizing the inverter slightly below peak DC wattage boosts morning and late-afternoon conversion efficiency.',
  },
  {
    id: 'faq-2',
    category: 'Batteries',
    question: 'How much usable capacity does the simulator reserve in LFP packs?',
    answer:
      'Each battery option reserves ten percent at the bottom of discharge to preserve cell cycle life, with a ninety-six percent one-way charge and discharge efficiency.',
  },
  {
    id: 'faq-3',
    category: 'Tariffs',
    question: 'When does a home battery pay back faster than panels alone?',
    answer:
      'Storage pays back quickly when evening peak electricity exceeds thirty-five cents per kilowatt-hour while midday solar export credits stay below ten cents.',
  },
  {
    id: 'faq-4',
    category: 'Circuits',
    question: 'Do changes on the Circuit loads page update the Planner automatically?',
    answer:
      'Yes. Pressing Apply to planner sends your exact daily kilowatt-hour sum directly into the simulation workbench and recalculates battery autonomy immediately.',
  },
  {
    id: 'faq-5',
    category: 'Hardware',
    question: 'Why model east-west roofs alongside south-facing arrays?',
    answer:
      'East-west pitches harvest roughly eleven percent less total annual energy, yet flatten noon spikes and match morning and late-afternoon household schedules naturally.',
  },
  {
    id: 'faq-6',
    category: 'Privacy',
    question: 'Where are saved scenarios and custom circuits stored?',
    answer:
      'All project numbers, custom appliances, and saved scenarios stay inside your browser storage, and can be exported anytime as a plain JSON file.',
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'tm-1',
    name: 'Maren Lindqvist',
    role: 'Grid modeling lead',
    focus: 'Hourly irradiance & inverter clipping curves',
    bio: 'Designs transparent simulation kernels so homeowners see real winter troughs alongside summer surplus.',
    badgeCode: 'SY-01',
  },
  {
    id: 'tm-2',
    name: 'Tariq Deshmukh',
    role: 'Power electronics engineer',
    focus: 'LFP dispatch logic & surge protection',
    bio: 'Maps inductive tool surges and heat-pump compressor starts against residential battery C-rates.',
    badgeCode: 'SY-02',
  },
  {
    id: 'tm-3',
    name: 'Nora Vestergaard',
    role: 'Tariff systems analyst',
    focus: 'Time-of-use arbitrage & payback math',
    bio: 'Benchmarks utility export tariffs and regional rate structures without inflated installer assumptions.',
    badgeCode: 'SY-03',
  },
];

