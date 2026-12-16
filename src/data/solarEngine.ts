export type Orientation = 'south' | 'east-west' | 'flat';
export type LoadProfile = 'wfh' | 'ev-evening' | 'heat-pump';
export type SeasonPreset = 'summer' | 'equinox' | 'winter';
export type TariffMode = 'flat' | 'tou';

export interface PlannerConfig {
  id?: string;
  name: string;
  arrayKw: number;
  orientation: Orientation;
  batteryKwh: number;
  dailyLoadKwh: number;
  loadProfile: LoadProfile;
  season: SeasonPreset;
  tariffMode: TariffMode;
  flatRate: number;
  peakRate: number;
  exportRate: number;
}

export interface HourlyPoint {
  hour: number;
  label: string;
  solarKw: number;
  loadKw: number;
  batterySocPct: number;
  batteryNetKw: number;
  gridImportKw: number;
  gridExportKw: number;
}

export interface MonthlyPoint {
  month: string;
  solarKwh: number;
  loadKwh: number;
}

export interface SimulationResult {
  hourly: HourlyPoint[];
  monthly: MonthlyPoint[];
  dailySolarKwh: number;
  dailyLoadKwh: number;
  annualSolarKwh: number;
  annualLoadKwh: number;
  selfSufficiencyPct: number;
  annualSavingsUsd: number;
  systemCostUsd: number;
  paybackYears: number;
  co2AvoidedKg: number;
  recommendedInverterKw: number;
  peakSunHours: number;
}

const ORIENTATION_FACTOR: Record<Orientation, number> = {
  south: 1.0,
  'east-west': 0.89,
  flat: 0.84,
};

const SEASON_IRRADIANCE: Record<SeasonPreset, number> = {
  summer: 1.24,
  equinox: 1.0,
  winter: 0.58,
};

const MONTHLY_FACTORS = [0.56, 0.68, 0.92, 1.08, 1.22, 1.3, 1.32, 1.21, 1.02, 0.82, 0.59, 0.48];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Normalized 24-hour curves summing to 1.0 across the day
function getSolarCurve(orientation: Orientation): number[] {
  const raw = Array.from({ length: 24 }, (_, h) => {
    if (orientation === 'east-west') {
      // Broader twin-shoulder output
      const morning = Math.exp(-Math.pow((h - 10.2) / 2.3, 2)) * 0.85;
      const afternoon = Math.exp(-Math.pow((h - 14.5) / 2.3, 2)) * 0.85;
      return h >= 6 && h <= 19 ? morning + afternoon : 0;
    }
    const center = orientation === 'flat' ? 12.4 : 12.6;
    const width = orientation === 'flat' ? 3.1 : 2.75;
    return h >= 6 && h <= 19 ? Math.exp(-Math.pow((h - center) / width, 2)) : 0;
  });
  const sum = raw.reduce((a, b) => a + b, 0) || 1;
  return raw.map((v) => v / sum);
}

function getLoadCurve(profile: LoadProfile): number[] {
  const raw = Array.from({ length: 24 }, (_, h) => {
    const base = 0.28;
    if (profile === 'wfh') {
      const morning = Math.exp(-Math.pow((h - 8) / 1.8, 2)) * 0.5;
      const midday = Math.exp(-Math.pow((h - 13) / 3.2, 2)) * 0.62;
      const evening = Math.exp(-Math.pow((h - 19.5) / 2.3, 2)) * 0.78;
      return base + morning + midday + evening;
    }
    if (profile === 'ev-evening') {
      const morning = Math.exp(-Math.pow((h - 7.5) / 1.6, 2)) * 0.45;
      const evCharge = h >= 18 && h <= 22 ? 1.55 : 0;
      const evening = Math.exp(-Math.pow((h - 20) / 2.1, 2)) * 0.7;
      return base + morning + evCharge + evening;
    }
    // heat-pump: strong early morning & night heating demand
    const dawn = Math.exp(-Math.pow((h - 6.5) / 2.5, 2)) * 1.1;
    const night = Math.exp(-Math.pow((h - 21) / 3.0, 2)) * 0.95;
    const day = Math.exp(-Math.pow((h - 13) / 3.5, 2)) * 0.35;
    return base + dawn + night + day;
  });
  const sum = raw.reduce((a, b) => a + b, 0) || 1;
  return raw.map((v) => v / sum);
}

export function simulateMicrogrid(config: PlannerConfig): SimulationResult {
  const solarCurve = getSolarCurve(config.orientation);
  const loadCurve = getLoadCurve(config.loadProfile);
  const orientFactor = ORIENTATION_FACTOR[config.orientation];
  const seasonFactor = SEASON_IRRADIANCE[config.season];

  // Baseline ~4.2 peak sun hours adjusted by orientation and season, 0.84 system derating
  const peakSunHours = +(4.2 * orientFactor * seasonFactor).toFixed(2);
  const dailySolarKwh = +(config.arrayKw * peakSunHours * 0.84).toFixed(2);
  const dailyLoadKwh = +config.dailyLoadKwh.toFixed(2);

  const usableBattery = Math.max(0, config.batteryKwh * 0.9);
  const maxChargeRateKw = config.batteryKwh > 0 ? Math.max(3.3, config.batteryKwh * 0.45) : 0;
  let storedKwh = usableBattery * 0.35; // start midnight with 35% reserve

  let selfConsumedKwh = 0;
  let gridImportDailyKwh = 0;
  let gridExportDailyKwh = 0;
  let dailyBillWithoutSolar = 0;
  let dailyBillWithSolar = 0;

  const hourly: HourlyPoint[] = Array.from({ length: 24 }, (_, hour) => {
    const solarKw = +(solarCurve[hour] * dailySolarKwh).toFixed(2);
    const loadKw = +(loadCurve[hour] * dailyLoadKwh).toFixed(2);
    const isPeakHour = hour >= 16 && hour <= 21;
    const importRate = config.tariffMode === 'tou' && isPeakHour ? config.peakRate : config.flatRate;

    dailyBillWithoutSolar += loadKw * importRate;

    const net = solarKw - loadKw;
    let batteryNetKw = 0;
    let gridImportKw = 0;
    let gridExportKw = 0;

    if (net >= 0) {
      // Solar covers load; surplus charges battery then exports
      selfConsumedKwh += loadKw;
      if (usableBattery > 0) {
        const room = usableBattery - storedKwh;
        const charge = Math.min(net, room / 0.96, maxChargeRateKw);
        storedKwh += charge * 0.96;
        batteryNetKw = +charge.toFixed(2);
        gridExportKw = +(net - charge).toFixed(2);
      } else {
        gridExportKw = +net.toFixed(2);
      }
      gridExportDailyKwh += gridExportKw;
    } else {
      // Deficit: solar direct + battery discharge + grid import
      const deficit = -net;
      selfConsumedKwh += solarKw;
      let discharge = 0;
      if (usableBattery > 0 && storedKwh > 0) {
        discharge = Math.min(deficit, storedKwh * 0.96, maxChargeRateKw);
        storedKwh -= discharge / 0.96;
        selfConsumedKwh += discharge;
        batteryNetKw = +(-discharge).toFixed(2);
      }
      gridImportKw = +(deficit - discharge).toFixed(2);
      gridImportDailyKwh += gridImportKw;
    }

    dailyBillWithSolar += gridImportKw * importRate - gridExportKw * config.exportRate;

    const socPct = usableBattery > 0 ? Math.round((storedKwh / usableBattery) * 100) : 0;

    return {
      hour,
      label: `${String(hour).padStart(2, '0')}:00`,
      solarKw,
      loadKw,
      batterySocPct: Math.max(0, Math.min(100, socPct)),
      batteryNetKw,
      gridImportKw,
      gridExportKw,
    };
  });

  // Annualize across all 12 seasonal factors normalized around equinox (mean ~ 0.933)
  const annualBaseSolar = config.arrayKw * 4.2 * orientFactor * 0.84;
  const monthly: MonthlyPoint[] = MONTHLY_FACTORS.map((mFactor, idx) => {
    const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][idx];
    const seasonalLoadAdj = config.loadProfile === 'heat-pump' ? (mFactor < 0.8 ? 1.28 : 0.88) : 1.0;
    return {
      month: MONTH_NAMES[idx],
      solarKwh: Math.round(annualBaseSolar * mFactor * days),
      loadKwh: Math.round(dailyLoadKwh * seasonalLoadAdj * days),
    };
  });

  const annualSolarKwh = monthly.reduce((acc, m) => acc + m.solarKwh, 0);
  const annualLoadKwh = monthly.reduce((acc, m) => acc + m.loadKwh, 0);

  const selfSufficiencyPct =
    dailyLoadKwh > 0 ? Math.min(100, Math.max(0, Math.round((selfConsumedKwh / dailyLoadKwh) * 100))) : 0;

  const dailySavings = Math.max(0.2, dailyBillWithoutSolar - dailyBillWithSolar);
  const annualSavingsUsd = Math.round(dailySavings * 365);

  // Installed hardware estimate (after standard incentive normalization)
  const systemCostUsd = Math.round(config.arrayKw * 1850 + config.batteryKwh * 620 + 2100);
  const paybackYears = +(systemCostUsd / Math.max(300, annualSavingsUsd)).toFixed(1);
  const co2AvoidedKg = Math.round(annualSolarKwh * 0.386);
  const recommendedInverterKw = +(config.arrayKw / 1.25).toFixed(1);

  return {
    hourly,
    monthly,
    dailySolarKwh,
    dailyLoadKwh,
    annualSolarKwh,
    annualLoadKwh,
    selfSufficiencyPct,
    annualSavingsUsd,
    systemCostUsd,
    paybackYears,
    co2AvoidedKg,
    recommendedInverterKw,
    peakSunHours,
  };
}

