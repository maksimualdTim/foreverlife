/** Stored package letters: A — Start, B — Pro, C — Elite. */
const PROGRAM_NAMES: Record<string, string> = {
  A: 'START',
  B: 'PRO',
  C: 'ELITE',
};

/** Display name of a program the API identifies by its stored letter. */
export function programName(program: string | null | undefined): string {
  return PROGRAM_NAMES[program ?? 'A'] ?? String(program);
}
