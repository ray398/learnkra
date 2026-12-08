export interface PayeBandSlice {
  label: string;
  ratePercent: number;
  bandLimit: number | null;
  taxableAmount: number;
  taxAmount: number;
}

export interface KenyanPayslipResult {
  grossMonthly: number;
  nssf: number;
  shif: number;
  housingLevy: number;
  totalAllowableDeductions: number;
  taxableIncome: number;
  grossPaye: number;
  personalRelief: number;
  netPaye: number;
  totalDeductions: number;
  netTakeHome: number;
  effectivePayeRate: number;
  marginalRatePercent: number;
  bands: PayeBandSlice[];
}

export interface TurnoverTaxResult {
  monthlySales: number;
  annualizedSales: number;
  status: 'below_threshold' | 'eligible' | 'above_threshold';
  monthlyTotDue: number;
  vatRegistrationRequired: boolean;
}

export interface RentalIncomeResult {
  monthlyRent: number;
  annualizedRent: number;
  status: 'below_threshold' | 'eligible' | 'above_threshold';
  monthlyMriDue: number;
  netRentAfterTax: number;
}

export const KENYA_PERSONAL_RELIEF = 2400;
export const SHIF_RATE = 0.0275;
export const SHIF_MIN = 300;
export const HOUSING_LEVY_RATE = 0.015;
export const NSSF_RATE = 0.06;
export const NSSF_UPPER_EARNINGS_LIMIT = 72000;
export const NSSF_MAX_CONTRIBUTION = NSSF_UPPER_EARNINGS_LIMIT * NSSF_RATE; // KSh 4,320

const PAYE_BANDS: Array<{ label: string; width: number | null; rate: number }> = [
  { label: '0 – 24,000', width: 24000, rate: 0.1 },
  { label: '24,001 – 32,333', width: 8333, rate: 0.25 },
  { label: '32,334 – 500,000', width: 467667, rate: 0.3 },
  { label: '500,001 – 800,000', width: 300000, rate: 0.325 },
  { label: 'Above 800,000', width: null, rate: 0.35 },
];

/**
 * Calculates Kenyan monthly PAYE and statutory deductions using current KRA graduated bands,
 * Personal Relief (KSh 2,400/mo), NSSF (6% capped at KSh 4,320), SHIF (2.75%, min KSh 300),
 * and Affordable Housing Levy (1.5%), all allowable deductions before PAYE.
 */
export function calculateKenyanPayslip(rawGrossMonthly: number): KenyanPayslipResult {
  const grossMonthly = Math.max(0, Math.round(rawGrossMonthly));

  if (grossMonthly === 0) {
    return {
      grossMonthly: 0,
      nssf: 0,
      shif: 0,
      housingLevy: 0,
      totalAllowableDeductions: 0,
      taxableIncome: 0,
      grossPaye: 0,
      personalRelief: 0,
      netPaye: 0,
      totalDeductions: 0,
      netTakeHome: 0,
      effectivePayeRate: 0,
      marginalRatePercent: 0,
      bands: PAYE_BANDS.map((b) => ({
        label: b.label,
        ratePercent: b.rate * 100,
        bandLimit: b.width,
        taxableAmount: 0,
        taxAmount: 0,
      })),
    };
  }

  const nssf = Math.round(Math.min(grossMonthly, NSSF_UPPER_EARNINGS_LIMIT) * NSSF_RATE);
  const shif = Math.round(Math.max(SHIF_MIN, grossMonthly * SHIF_RATE));
  const housingLevy = Math.round(grossMonthly * HOUSING_LEVY_RATE);

  const totalAllowableDeductions = nssf + shif + housingLevy;
  const taxableIncome = Math.max(0, grossMonthly - totalAllowableDeductions);

  let remaining = taxableIncome;
  let grossPayeExact = 0;
  let marginalRatePercent = 10;

  const bands: PayeBandSlice[] = PAYE_BANDS.map((band) => {
    const slice =
      remaining <= 0
        ? 0
        : band.width === null
          ? remaining
          : Math.min(remaining, band.width);

    if (slice > 0) {
      marginalRatePercent = band.rate * 100;
    }

    const taxAmount = slice * band.rate;
    grossPayeExact += taxAmount;
    remaining = Math.max(0, remaining - slice);

    return {
      label: band.label,
      ratePercent: band.rate * 100,
      bandLimit: band.width,
      taxableAmount: Math.round(slice),
      taxAmount: Math.round(taxAmount),
    };
  });

  const grossPaye = Math.round(grossPayeExact);
  const personalRelief = Math.min(grossPaye, KENYA_PERSONAL_RELIEF);
  const netPaye = Math.max(0, grossPaye - KENYA_PERSONAL_RELIEF);

  const totalDeductions = nssf + shif + housingLevy + netPaye;
  const netTakeHome = Math.max(0, grossMonthly - totalDeductions);
  const effectivePayeRate = grossMonthly > 0 ? Number(((netPaye / grossMonthly) * 100).toFixed(1)) : 0;

  return {
    grossMonthly,
    nssf,
    shif,
    housingLevy,
    totalAllowableDeductions,
    taxableIncome,
    grossPaye,
    personalRelief,
    netPaye,
    totalDeductions,
    netTakeHome,
    effectivePayeRate,
    marginalRatePercent: netPaye === 0 ? 0 : marginalRatePercent,
    bands,
  };
}

/**
 * Calculates Kenyan Turnover Tax (TOT) at 3% on gross monthly sales
 * for MSMEs earning between KSh 1,000,000 and KSh 25,000,000 annually.
 */
export function calculateTurnoverTax(rawMonthlySales: number): TurnoverTaxResult {
  const monthlySales = Math.max(0, Math.round(rawMonthlySales));
  const annualizedSales = monthlySales * 12;
  const vatRegistrationRequired = annualizedSales >= 5_000_000;

  if (annualizedSales < 1_000_000) {
    return {
      monthlySales,
      annualizedSales,
      status: 'below_threshold',
      monthlyTotDue: 0,
      vatRegistrationRequired,
    };
  }

  if (annualizedSales > 25_000_000) {
    return {
      monthlySales,
      annualizedSales,
      status: 'above_threshold',
      monthlyTotDue: 0,
      vatRegistrationRequired,
    };
  }

  return {
    monthlySales,
    annualizedSales,
    status: 'eligible',
    monthlyTotDue: Math.round(monthlySales * 0.03),
    vatRegistrationRequired,
  };
}

/**
 * Calculates Kenyan Monthly Residential Rental Income (MRI) tax at 7.5%
 * for landlords earning between KSh 288,000 and KSh 15,000,000 annually.
 */
export function calculateRentalIncomeTax(rawMonthlyRent: number): RentalIncomeResult {
  const monthlyRent = Math.max(0, Math.round(rawMonthlyRent));
  const annualizedRent = monthlyRent * 12;

  if (annualizedRent < 288_000) {
    return {
      monthlyRent,
      annualizedRent,
      status: 'below_threshold',
      monthlyMriDue: 0,
      netRentAfterTax: monthlyRent,
    };
  }

  if (annualizedRent > 15_000_000) {
    return {
      monthlyRent,
      annualizedRent,
      status: 'above_threshold',
      monthlyMriDue: 0,
      netRentAfterTax: monthlyRent,
    };
  }

  const monthlyMriDue = Math.round(monthlyRent * 0.075);
  return {
    monthlyRent,
    annualizedRent,
    status: 'eligible',
    monthlyMriDue,
    netRentAfterTax: monthlyRent - monthlyMriDue,
  };
}

export function formatKsh(amount: number): string {
  return `KSh ${Math.round(amount).toLocaleString('en-KE')}`;
}
