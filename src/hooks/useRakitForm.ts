import { useCallback } from 'react';
import {
  useForm,
  type DefaultValues,
  type FieldErrors,
  type FieldValues,
  type Path,
  type Resolver,
  type UseFormProps,
  type UseFormReturn,
} from 'react-hook-form';
import { RakitApiError } from '../types/protocol';

/** Minimal structural interface yang kompatibel dengan Zod v3 maupun Zod v4. */
export interface ZodLikeSchema<TOutput> {
  safeParseAsync: (
    data: unknown,
  ) => Promise<
    | { success: true; data: TOutput }
    | { success: false; error: { issues: Array<{ path: PropertyKey[]; message: string }> } }
  >;
}

/**
 * Resolver Zod ringan yang kompatibel penuh dengan Zod v3 & Zod v4 tanpa konflik tipe eksternal.
 */
export function createZodResolver<TFieldValues extends FieldValues>(
  schema: ZodLikeSchema<TFieldValues>,
): Resolver<TFieldValues> {
  return async (values) => {
    const result = await schema.safeParseAsync(values);
    if (result.success) {
      return {
        values: result.data,
        errors: {},
      };
    }

    const fieldErrors: Record<string, { type: string; message: string }> = {};
    for (const issue of result.error.issues) {
      const pathKey = issue.path.map(String).join('.') || 'root';
      if (!fieldErrors[pathKey]) {
        fieldErrors[pathKey] = {
          type: 'validation',
          message: issue.message,
        };
      }
    }

    return {
      values: {} as Record<string, never>,
      errors: fieldErrors as unknown as FieldErrors<TFieldValues>,
    };
  };
}

export interface UseRakitFormOptions<TFieldValues extends FieldValues>
  extends Omit<UseFormProps<TFieldValues>, 'resolver' | 'defaultValues'> {
  schema?: ZodLikeSchema<TFieldValues>;
  defaultValues?: DefaultValues<TFieldValues>;
}

export type UseRakitFormReturn<TFieldValues extends FieldValues> =
  UseFormReturn<TFieldValues> & {
    /**
     * Memetakan error server (`RakitApiError`) otomatis ke form:
     * - `422 VALIDATION_ERROR` (`details.fields`) -> merah tepat di bawah input masing-masing.
     * - Error lain (`409 VERSION_CONFLICT`, `403`, `500`) -> `root.serverError`.
     */
    applyServerError: (err: unknown) => void;
    /**
     * Membungkus `handleSubmit` agar error `RakitApiError` dari API otomatis dipetakan ke form.
     */
    handleRakitSubmit: (
      onValid: (values: TFieldValues) => void | Promise<void>,
    ) => (e?: React.BaseSyntheticEvent) => Promise<void>;
  };

/**
 * Hook form standar `@rakit/fe-react` di atas `react-hook-form` + validasi Zod
 * dengan auto-mapping error `422 VALIDATION_ERROR` dari `rakit_be_rust`.
 */
export function useRakitForm<TFieldValues extends FieldValues>({
  schema,
  defaultValues,
  ...rest
}: UseRakitFormOptions<TFieldValues> = {}): UseRakitFormReturn<TFieldValues> {
  const form = useForm<TFieldValues>({
    defaultValues,
    resolver: schema ? createZodResolver(schema) : undefined,
    ...rest,
  });

  const applyServerError = useCallback(
    (err: unknown) => {
      if (err instanceof RakitApiError) {
        const entries = Object.entries(err.fieldErrors);
        if (entries.length > 0) {
          for (const [field, message] of entries) {
            form.setError(field as Path<TFieldValues>, {
              type: 'server',
              message,
            });
          }
          return;
        }
        form.setError('root.serverError' as Path<TFieldValues>, {
          type: err.code,
          message: err.message,
        });
        return;
      }

      const fallbackMessage =
        err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan data.';
      form.setError('root.serverError' as Path<TFieldValues>, {
        type: 'unknown',
        message: fallbackMessage,
      });
    },
    [form],
  );

  const handleRakitSubmit = useCallback(
    (onValid: (values: TFieldValues) => void | Promise<void>) =>
      form.handleSubmit(async (values) => {
        form.clearErrors('root');
        try {
          await onValid(values);
        } catch (err) {
          applyServerError(err);
        }
      }),
    [form, applyServerError],
  );

  return {
    ...form,
    applyServerError,
    handleRakitSubmit,
  };
}
