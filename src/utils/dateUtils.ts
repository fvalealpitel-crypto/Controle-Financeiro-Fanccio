import { Transaction } from '../types';

export const MONTH_NAMES_SHORT = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
];

export const MONTH_NAMES_FULL = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const MONTH_MAP: Record<string, number> = {
  jan: 0, janeiro: 0,
  fev: 1, fevereiro: 1,
  mar: 2, marco: 2, 'março': 2,
  abr: 3, abril: 3,
  mai: 4, maio: 4,
  jun: 5, junho: 5,
  jul: 6, julho: 6,
  ago: 7, agosto: 7,
  set: 8, setembro: 8,
  out: 9, outubro: 9,
  nov: 10, novembro: 10,
  dez: 11, dezembro: 11,
};

/**
 * Parses any date string (ISO '2026-08-17', '17/08/2026', 'Hoje, 17 ago', '15 de Mai 2025', etc.)
 * into a structured { year, month (0-11), day } object.
 */
export function parseTransactionDate(dateStr: string): { year: number; month: number; day: number } {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  const currentDay = new Date().getDate();

  if (!dateStr || typeof dateStr !== 'string') {
    return { year: currentYear, month: currentMonth, day: currentDay };
  }

  const cleanStr = dateStr.trim();

  // 1. ISO format: YYYY-MM-DD
  const isoMatch = cleanStr.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10) - 1;
    const day = parseInt(isoMatch[3], 10);
    return { year, month: Math.max(0, Math.min(11, month)), day };
  }

  // 2. Brazilian format: DD/MM/YYYY or DD-MM-YYYY
  const brMatch = cleanStr.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (brMatch) {
    const day = parseInt(brMatch[1], 10);
    const month = parseInt(brMatch[2], 10) - 1;
    const year = parseInt(brMatch[3], 10);
    return { year, month: Math.max(0, Math.min(11, month)), day };
  }

  // 3. Text format: "Hoje, 17 ago", "17 de ago de 2026", "Novembro 2023"
  const lower = cleanStr.toLowerCase();
  
  // Extract year if present (4 digits, e.g. 2023, 2024, 2025, 2026)
  const yearMatch = lower.match(/\b(20\d{2})\b/);
  const year = yearMatch ? parseInt(yearMatch[1], 10) : currentYear;

  // Extract month
  let foundMonth = currentMonth;
  for (const [key, mIndex] of Object.entries(MONTH_MAP)) {
    if (lower.includes(key)) {
      foundMonth = mIndex;
      break;
    }
  }

  // Extract day
  const dayMatch = lower.match(/\b(\d{1,2})\b/);
  const day = dayMatch ? parseInt(dayMatch[1], 10) : currentDay;

  return { year, month: foundMonth, day };
}

/**
 * Returns a list of all distinct years found in transactions, plus the current year.
 * Sorted descending.
 */
export function getDistinctYearsFromTransactions(transactions: Transaction[]): number[] {
  const currentYear = new Date().getFullYear();
  const yearsSet = new Set<number>([currentYear, currentYear - 1, currentYear - 2]);

  transactions.forEach((tx) => {
    const parsed = parseTransactionDate(tx.date);
    yearsSet.add(parsed.year);
  });

  return Array.from(yearsSet).sort((a, b) => b - a);
}

export interface MonthReportItem {
  monthIndex: number;
  monthShort: string;
  monthFull: string;
  year: number;
  receitas: number;
  despesas: number;
  saldo: number;
  count: number;
}

export interface YearReportItem {
  year: number;
  receitas: number;
  despesas: number;
  saldo: number;
  count: number;
}

/**
 * Calculates 12 months data for a specific year from transactions list.
 */
export function calculateMonthlyReportForYear(
  transactions: Transaction[],
  targetYear: number,
  statusFilter?: 'all' | 'completed' | 'processing' | 'pending',
  categoryFilter?: string
): MonthReportItem[] {
  // Initialize 12 months
  const months: MonthReportItem[] = MONTH_NAMES_SHORT.map((shortName, idx) => ({
    monthIndex: idx,
    monthShort: shortName,
    monthFull: MONTH_NAMES_FULL[idx],
    year: targetYear,
    receitas: 0,
    despesas: 0,
    saldo: 0,
    count: 0,
  }));

  transactions.forEach((tx) => {
    // Apply status filter if provided
    if (statusFilter && statusFilter !== 'all') {
      if (statusFilter === 'completed' && tx.status !== 'completed') return;
      if ((statusFilter === 'processing' || statusFilter === 'pending') && tx.status === 'completed') return;
    }

    // Apply category filter if provided
    if (categoryFilter && categoryFilter !== 'all' && tx.category !== categoryFilter) {
      return;
    }

    const { year, month } = parseTransactionDate(tx.date);
    if (year === targetYear && month >= 0 && month < 12) {
      if (tx.type === 'income') {
        months[month].receitas += tx.amount;
      } else {
        months[month].despesas += tx.amount;
      }
      months[month].saldo = months[month].receitas - months[month].despesas;
      months[month].count += 1;
    }
  });

  return months;
}

/**
 * Calculates consolidated year-over-year data from transactions.
 */
export function calculateYearlyReport(
  transactions: Transaction[],
  yearsList: number[],
  statusFilter?: 'all' | 'completed' | 'processing' | 'pending',
  categoryFilter?: string
): YearReportItem[] {
  const yearsMap: Record<number, YearReportItem> = {};

  yearsList.forEach((y) => {
    yearsMap[y] = {
      year: y,
      receitas: 0,
      despesas: 0,
      saldo: 0,
      count: 0,
    };
  });

  transactions.forEach((tx) => {
    if (statusFilter && statusFilter !== 'all') {
      if (statusFilter === 'completed' && tx.status !== 'completed') return;
      if ((statusFilter === 'processing' || statusFilter === 'pending') && tx.status === 'completed') return;
    }

    if (categoryFilter && categoryFilter !== 'all' && tx.category !== categoryFilter) {
      return;
    }

    const { year } = parseTransactionDate(tx.date);
    if (!yearsMap[year]) {
      yearsMap[year] = {
        year,
        receitas: 0,
        despesas: 0,
        saldo: 0,
        count: 0,
      };
    }

    if (tx.type === 'income') {
      yearsMap[year].receitas += tx.amount;
    } else {
      yearsMap[year].despesas += tx.amount;
    }
    yearsMap[year].saldo = yearsMap[year].receitas - yearsMap[year].despesas;
    yearsMap[year].count += 1;
  });

  return Object.values(yearsMap).sort((a, b) => a.year - b.year);
}
