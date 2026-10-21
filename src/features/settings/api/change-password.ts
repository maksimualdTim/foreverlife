import { api } from '@/lib/api/client';
import { isApiError } from '@/lib/api/errors';

export type ChangePasswordInput = {
  current_password: string;

  new_password: string;

  password_confirmation: string;
};

export type ChangePasswordErrorCode =
  | 'INVALID_CURRENT_PASSWORD'
  | 'PASSWORD_SAME_AS_CURRENT'
  | 'PASSWORD_TOO_WEAK'
  | 'VALIDATION_ERROR'
  | 'SESSION_EXPIRED'
  | 'UNKNOWN';

export class ChangePasswordError extends Error {
  constructor(
    public readonly code: ChangePasswordErrorCode,

    message: string,

    public readonly status: number,
  ) {
    super(message);

    this.name = 'ChangePasswordError';
  }
}

export async function changePassword(
  input: ChangePasswordInput,
): Promise<void> {
  try {
    await api.patch('profile/password', input, { handleSessionErrors: false });

    return;
  } catch (error) {
    if (!isApiError(error)) {
      throw new ChangePasswordError('UNKNOWN', String(error), 0);
    }

    if (error.status === 401) {
      throw new ChangePasswordError(
        'SESSION_EXPIRED',
        error.message,
        error.status,
      );
    }

    if (error.code === 'INVALID_CURRENT_PASSWORD') {
      throw new ChangePasswordError(
        'INVALID_CURRENT_PASSWORD',
        error.message,
        error.status,
      );
    }

    if (error.code === 'PASSWORD_SAME_AS_CURRENT') {
      throw new ChangePasswordError(
        'PASSWORD_SAME_AS_CURRENT',
        error.message,
        error.status,
      );
    }

    if (error.errors.new_password) {
      throw new ChangePasswordError(
        'PASSWORD_TOO_WEAK',
        error.errors.new_password,
        error.status,
      );
    }

    const validationMessage = Object.values(error.errors).at(0);

    if (validationMessage) {
      throw new ChangePasswordError(
        'VALIDATION_ERROR',
        validationMessage,
        error.status,
      );
    }

    throw new ChangePasswordError('UNKNOWN', error.message, error.status);
  }
}
