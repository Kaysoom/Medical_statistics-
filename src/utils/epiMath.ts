export interface Table2x2Input {
  a: number;
  b: number;
  c: number;
  d: number;
}

export interface Table2x2Result {
  exposedTotal: number;
  unexposedTotal: number;
  outcomeTotal: number;
  noOutcomeTotal: number;
  grandTotal: number;
  incidenceExposed: number | null;
  incidenceUnexposed: number | null;
  rr: number | null;
  or: number | null;
  prevalence: number | null;
  rrInterpretation: string;
  orInterpretation: string;
}

export function interpretRatio(value: number | null): string {
  if (value === null || !Number.isFinite(value)) {
    return 'غير قابل للحساب (تأكد من أن المقام لا يساوي صفراً)';
  }
  if (Math.abs(value - 1) < 1e-9) {
    return 'لا يوجد ارتباط بين التعرض والمرض (= 1)';
  }
  if (value > 1) {
    return `ارتباط إيجابي: التعرض عامل خطورة للمرض (${formatStatNumber(value)} أضعاف)`;
  }
  return `ارتباط سلبي: التعرض عامل واقٍ من المرض (${formatStatNumber(value)})`;
}

export function formatStatNumber(value: number | null, digits = 2): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return Number(value.toFixed(digits)).toString();
}

export function computeTable2x2(input: Table2x2Input): Table2x2Result {
  const a = Math.max(0, Number.isFinite(input.a) ? input.a : 0);
  const b = Math.max(0, Number.isFinite(input.b) ? input.b : 0);
  const c = Math.max(0, Number.isFinite(input.c) ? input.c : 0);
  const d = Math.max(0, Number.isFinite(input.d) ? input.d : 0);

  const exposedTotal = a + b;
  const unexposedTotal = c + d;
  const outcomeTotal = a + c;
  const noOutcomeTotal = b + d;
  const grandTotal = exposedTotal + unexposedTotal;

  const incidenceExposed = exposedTotal > 0 ? a / exposedTotal : null;
  const incidenceUnexposed = unexposedTotal > 0 ? c / unexposedTotal : null;
  const rr =
    incidenceExposed !== null && incidenceUnexposed !== null && incidenceUnexposed > 0
      ? incidenceExposed / incidenceUnexposed
      : null;

  const or = b * c > 0 ? (a * d) / (b * c) : null;
  const prevalence = grandTotal > 0 ? outcomeTotal / grandTotal : null;

  return {
    exposedTotal,
    unexposedTotal,
    outcomeTotal,
    noOutcomeTotal,
    grandTotal,
    incidenceExposed,
    incidenceUnexposed,
    rr,
    or,
    prevalence,
    rrInterpretation: interpretRatio(rr),
    orInterpretation: interpretRatio(or),
  };
}

export function computePrevalence(cases: number, population: number): number | null {
  if (!Number.isFinite(cases) || !Number.isFinite(population) || population <= 0 || cases < 0) {
    return null;
  }
  return cases / population;
}

export function computeIncidence(newCases: number, totalPopulation: number, existingCases = 0): number | null {
  const atRisk = totalPopulation - existingCases;
  if (!Number.isFinite(newCases) || !Number.isFinite(atRisk) || atRisk <= 0 || newCases < 0) {
    return null;
  }
  return newCases / atRisk;
}
