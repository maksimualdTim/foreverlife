/** A failed API operation as the frontend presents it. */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    /** Laravel validation errors, first message per field. */
    public readonly errors: Record<string, string> = {},
    /** Machine-readable operation or workflow code, when Laravel sends one. */
    public readonly code: string | null = null,
    public readonly body: unknown = null,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  get isValidation(): boolean {
    return this.status === 422;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** Converts a Laravel error body into an ApiError. */
export function toApiError(status: number, body: unknown): ApiError {
  const payload =
    body !== null && typeof body === 'object'
      ? (body as Record<string, unknown>)
      : {};
  const errors: Record<string, string> = {};

  if (payload.errors && typeof payload.errors === 'object') {
    for (const [field, messages] of Object.entries(
      payload.errors as Record<string, unknown>,
    )) {
      const first = Array.isArray(messages) ? messages[0] : messages;

      if (typeof first === 'string') {
        errors[field] = first;
      }
    }
  }

  return new ApiError(
    status,
    typeof payload.message === 'string' ? payload.message : 'Request failed.',
    errors,
    typeof payload.code === 'string' ? payload.code : null,
    body,
  );
}
