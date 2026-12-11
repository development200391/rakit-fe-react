import React, { useId, useRef, useState } from 'react';
import { ImagePlus, Trash2, UploadCloud } from 'lucide-react';
import { cn } from '../../utils/cn';
import { compressImageToWebP, type CompressWebPOptions } from '../../utils/image';
import { Button } from './Button';

export interface ImageUploadProps {
  label?: string;
  value?: string | null;
  onSelectFile: (file: File | null, previewUrl: string | null) => void;
  maxSizeMb?: number;
  compressToWebP?: boolean;
  compressOptions?: CompressWebPOptions;
  error?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Komponen Drag-and-Drop upload gambar dengan validasi MIME/ukuran, preview,
 * serta kompresi otomatis sisi browser ke `WebP` sebelum diunggah ke MinIO/S3.
 */
export function ImageUpload({
  label,
  value,
  onSelectFile,
  maxSizeMb = 5,
  compressToWebP = true,
  compressOptions,
  error,
  disabled = false,
  className,
}: ImageUploadProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleFile = async (rawFile: File | undefined) => {
    if (!rawFile) return;
    setLocalError(null);

    if (!rawFile.type.startsWith('image/')) {
      setLocalError('Format file tidak didukung. Gunakan JPG, PNG, atau WebP.');
      return;
    }

    const maxBytes = maxSizeMb * 1024 * 1024;
    if (rawFile.size > maxBytes) {
      setLocalError(`Ukuran gambar maksimal ${maxSizeMb} MB.`);
      return;
    }

    setProcessing(true);
    try {
      const finalFile = compressToWebP
        ? await compressImageToWebP(rawFile, compressOptions)
        : rawFile;
      const previewUrl =
        typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
          ? URL.createObjectURL(finalFile)
          : null;
      onSelectFile(finalFile, previewUrl);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Gagal memproses gambar.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    void handleFile(e.dataTransfer.files?.[0]);
  };

  const displayError = error ?? localError;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-[var(--rakit-text)]">
          {label}
        </label>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-colors',
          dragging
            ? 'border-[var(--rakit-accent)] bg-orange-50/40 dark:bg-orange-950/20'
            : displayError
              ? 'border-[var(--rakit-danger)] bg-[var(--rakit-surface)]'
              : 'border-[var(--rakit-border)] bg-[var(--rakit-surface)]',
          disabled && 'opacity-60 pointer-events-none',
        )}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={disabled || processing}
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
          className="sr-only"
        />

        {value ? (
          <div className="flex flex-col items-center gap-3">
            <img
              src={value}
              alt={label ?? 'Preview gambar'}
              className="h-32 w-32 rounded-lg object-cover border border-[var(--rakit-border)]"
            />
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<ImagePlus className="h-3.5 w-3.5" />}
                onClick={() => inputRef.current?.click()}
                loading={processing}
              >
                Ganti Foto
              </Button>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Trash2 className="h-3.5 w-3.5 text-[var(--rakit-danger)]" />}
                onClick={() => onSelectFile(null, null)}
              >
                Hapus
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <UploadCloud className="h-8 w-8 text-[var(--rakit-text-muted)]" />
            <div className="text-sm text-[var(--rakit-text)]">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="font-semibold text-[var(--rakit-accent)] hover:underline cursor-pointer"
              >
                Pilih gambar
              </button>{' '}
              atau tarik ke sini
            </div>
            <p className="text-xs text-[var(--rakit-text-muted)]">
              JPG, PNG, WebP (maks. {maxSizeMb} MB
              {compressToWebP ? ' · otomatis kompresi WebP' : ''})
            </p>
          </div>
        )}
      </div>

      {displayError && (
        <p role="alert" className="text-xs font-medium text-[var(--rakit-danger)]">
          {displayError}
        </p>
      )}
    </div>
  );
}
