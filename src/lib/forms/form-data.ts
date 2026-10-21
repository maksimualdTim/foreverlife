/**
 * Multipart body in the bracket notation Laravel reads (`a[b][0]=…`), for
 * forms with file uploads. Booleans become 1/0 and null becomes an empty value.
 */
export function toFormData(values: Record<string, unknown>): FormData {
  const form = new FormData();

  const append = (key: string, value: unknown): void => {
    if (value instanceof Blob) {
      form.append(key, value);
    } else if (Array.isArray(value)) {
      value.forEach((item, index) => append(`${key}[${index}]`, item));
    } else if (value !== null && typeof value === 'object') {
      for (const [name, item] of Object.entries(
        value as Record<string, unknown>,
      )) {
        append(`${key}[${name}]`, item);
      }
    } else if (typeof value === 'boolean') {
      form.append(key, value ? '1' : '0');
    } else if (value === null || value === undefined) {
      form.append(key, '');
    } else {
      form.append(key, String(value));
    }
  };

  for (const [key, value] of Object.entries(values)) {
    append(key, value);
  }

  return form;
}
