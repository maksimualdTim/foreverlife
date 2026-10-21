'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { apiRequest } from '@/lib/api/client';
import { ApiError, isApiError } from '@/lib/api/errors';

type Errors<T> = Partial<Record<keyof T | string, string>>;

export type SubmitOptions<T, R> = {
  onSuccess?: (result: R) => void | Promise<void>;
  onError?: (errors: Errors<T>, error: ApiError) => void;
  onFinish?: () => void;
  /** Field names reset to their defaults after success. */
  resetOnSuccess?: Array<keyof T> | true;
};

/**
 * Form state for an API operation: values, Laravel's field errors, the
 * pending flag, upload progress and a short-lived success flag. Submitted
 * values stay in place when validation fails.
 */
export function useApiForm<T extends Record<string, unknown>>(initial: T) {
  const defaults = useRef<T>(initial);
  const [data, setDataState] = useState<T>(initial);
  const [errors, setErrors] = useState<Errors<T>>({});
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [recentlySuccessful, setRecentlySuccessful] = useState(false);
  const transformer = useRef<(data: T) => unknown>((value) => value);
  const successTimer = useRef<number | undefined>(undefined);
  const controller = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      window.clearTimeout(successTimer.current);
      controller.current?.abort();
    },
    [],
  );

  const setData = useCallback(
    (key: keyof T | Partial<T> | ((previous: T) => T), value?: unknown) => {
      setDataState((previous) => {
        if (typeof key === 'function') {
          return (key as (previous: T) => T)(previous);
        }

        if (typeof key === 'object') {
          return { ...previous, ...key };
        }

        return { ...previous, [key]: value };
      });
    },
    [],
  );

  const clearErrors = useCallback((...fields: Array<keyof T | string>) => {
    setErrors((previous) => {
      if (fields.length === 0) {
        return {};
      }

      const next = { ...previous };
      for (const field of fields) delete next[field];

      return next;
    });
  }, []);

  const setError = useCallback(
    (field: keyof T | string | Errors<T>, message?: string) => {
      setErrors((previous) =>
        typeof field === 'object'
          ? { ...previous, ...field }
          : { ...previous, [field]: message ?? '' },
      );
    },
    [],
  );

  const reset = useCallback((...fields: Array<keyof T>) => {
    setDataState((previous) => {
      if (fields.length === 0) {
        return defaults.current;
      }

      const next = { ...previous };
      for (const field of fields) next[field] = defaults.current[field];

      return next;
    });
  }, []);

  const setDefaults = useCallback((values?: Partial<T>) => {
    setDataState((current) => {
      defaults.current = { ...current, ...values };

      return values ? { ...current, ...values } : current;
    });
  }, []);

  const transform = useCallback((callback: (data: T) => unknown) => {
    transformer.current = callback;
  }, []);

  const submit = useCallback(
    async <R = unknown>(
      method: 'post' | 'put' | 'patch' | 'delete',
      path: string,
      options: SubmitOptions<T, R> = {},
    ): Promise<R | undefined> => {
      controller.current?.abort();
      controller.current = new AbortController();
      setProcessing(true);
      setProgress(null);
      setRecentlySuccessful(false);

      try {
        const body = transformer.current(data);
        const result = await apiRequest<R>(method.toUpperCase(), path, {
          body,
          signal: controller.current.signal,
          onProgress: body instanceof FormData ? setProgress : undefined,
        });

        setErrors({});

        if (options.resetOnSuccess === true) {
          setDataState(defaults.current);
        } else if (options.resetOnSuccess) {
          const fields = options.resetOnSuccess;
          setDataState((previous) => {
            const next = { ...previous };
            for (const field of fields) next[field] = defaults.current[field];

            return next;
          });
        }

        setRecentlySuccessful(true);
        window.clearTimeout(successTimer.current);
        successTimer.current = window.setTimeout(
          () => setRecentlySuccessful(false),
          2000,
        );
        await options.onSuccess?.(result);

        return result;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return undefined;
        }

        const apiError = isApiError(error)
          ? error
          : new ApiError(0, String(error));
        const fieldErrors: Errors<T> =
          Object.keys(apiError.errors).length > 0
            ? (apiError.errors as Errors<T>)
            : ({ form: apiError.message } as Errors<T>);

        setErrors(fieldErrors);
        options.onError?.(fieldErrors, apiError);

        return undefined;
      } finally {
        setProcessing(false);
        setProgress(null);
        options.onFinish?.();
      }
    },
    [data],
  );

  return {
    data,
    setData,
    errors,
    hasErrors: Object.keys(errors).length > 0,
    processing,
    progress,
    recentlySuccessful,
    clearErrors,
    setError,
    reset,
    setDefaults,
    transform,
    submit,
    post: <R = unknown>(path: string, options?: SubmitOptions<T, R>) =>
      submit<R>('post', path, options),
    put: <R = unknown>(path: string, options?: SubmitOptions<T, R>) =>
      submit<R>('put', path, options),
    patch: <R = unknown>(path: string, options?: SubmitOptions<T, R>) =>
      submit<R>('patch', path, options),
    delete: <R = unknown>(path: string, options?: SubmitOptions<T, R>) =>
      submit<R>('delete', path, options),
  };
}
