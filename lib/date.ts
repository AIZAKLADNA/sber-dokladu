const CZECH_MONTHS = [
  "leden", "únor", "březen", "duben", "květen", "červen",
  "červenec", "srpen", "září", "říjen", "listopad", "prosinec",
];

export function monthYearCs(date: Date): string {
  const name = CZECH_MONTHS[date.getMonth()];
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${date.getFullYear()}`;
}

export function monthNameCs(monthIndex0: number): string {
  const name = CZECH_MONTHS[monthIndex0];
  return `${name.charAt(0).toUpperCase()}${name.slice(1)}`;
}
