import React from 'react';
import {
  Controller,
  FormProvider,
  useFormContext,
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldValues,
  type Path,
} from 'react-hook-form';
import { AlertCircle } from 'lucide-react';
import type { UseRakitFormReturn } from '../../hooks/useRakitForm';
import { cn } from '../../utils/cn';
import { Button, type ButtonProps } from '../primitives/Button';

export interface RakitFormProps<TFieldValues extends FieldValues> {
  form: UseRakitFormReturn<TFieldValues>;
  onSubmit: (values: TFieldValues) => void | Promise<void>;
  children: React.ReactNode;
  className?: string;
}

/**
 * Container form terintegrasi dengan `useRakitForm`:
 * otomatis menangkap `RakitApiError` (`422` per-field & `409`/`500` root alert banner).
 */
export function RakitForm<TFieldValues extends FieldValues>({
  form,
  onSubmit,
  children,
  className,
}: RakitFormProps<TFieldValues>) {
  const rootError = (
    form.formState.errors.root as { serverError?: { message?: string } } | undefined
  )?.serverError?.message;

  return (
    <FormProvider {...form}>
      <form
        noValidate
        onSubmit={(e) => {
          void form.handleRakitSubmit(onSubmit)(e);
        }}
        className={cn('flex flex-col gap-4', className)}
      >
        {rootError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{rootError}</span>
          </div>
        )}
        {children}
      </form>
    </FormProvider>
  );
}

export interface FormFieldProps<
  TFieldValues extends FieldValues,
  TName extends Path<TFieldValues>,
> {
  name: TName;
  render: (params: {
    field: ControllerRenderProps<TFieldValues, TName>;
    fieldState: ControllerFieldState;
    error?: string;
  }) => React.ReactElement;
}

/**
 * Menghubungkan input apa pun (`Input`, `CurrencyInput`, `Select`, `Switch`) ke `<RakitForm>`
 * dengan penerusan `error` otomatis (dari validasi Zod maupun `422` server).
 */
export function FormField<
  TFieldValues extends FieldValues,
  TName extends Path<TFieldValues>,
>({ name, render }: FormFieldProps<TFieldValues, TName>) {
  const { control } = useFormContext<TFieldValues>();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) =>
        render({
          field,
          fieldState,
          error: fieldState.error?.message,
        })
      }
    />
  );
}

/** Tombol submit yang otomatis masuk state `loading` saat form sedang diproses. */
export function FormSubmitButton({
  children = 'Simpan',
  loading,
  ...props
}: ButtonProps) {
  const { formState } = useFormContext();
  return (
    <Button type="submit" loading={loading ?? formState.isSubmitting} {...props}>
      {children}
    </Button>
  );
}
