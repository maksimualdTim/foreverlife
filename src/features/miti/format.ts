/** «1:05:09», «12:04» */
export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const rest = String(total % 60).padStart(2, '0');

  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${rest}`
    : `${minutes}:${rest}`;
}

/** File sizes in the units of the active language (Б, КБ, МБ, ГБ). */
export function formatFileSize(
  bytes: number,
  units: [string, string, string, string],
): string {
  let value = bytes;
  let unit = 0;

  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }

  const rounded = unit === 0 ? String(value) : value.toFixed(value < 10 ? 1 : 0);

  return `${rounded.replace('.', ',')} ${units[unit]}`;
}
