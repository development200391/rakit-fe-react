import { useCallback, useState } from 'react';
import { RakitApiError } from '../types/protocol';

export interface VersionConflictState {
  message: string;
  expectedVersion?: number | null;
  receivedVersion?: number;
}

export interface UseOptimisticVersionOptions<T> {
  initialData: T;
  initialVersion: number;
  onConflict?: (conflict: VersionConflictState, err: RakitApiError) => void;
}

/**
 * Hook untuk mengelola entitas berkolom `version` dan menangani `409 VERSION_CONFLICT`
 * dari `rakit_be_rust` (*optimistic locking*) secara rapi.
 */
export function useOptimisticVersion<T>({
  initialData,
  initialVersion,
  onConflict,
}: UseOptimisticVersionOptions<T>) {
  const [data, setData] = useState<T>(initialData);
  const [version, setVersion] = useState<number>(initialVersion);
  const [conflict, setConflict] = useState<VersionConflictState | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  const syncFromServer = useCallback((nextData: T, nextVersion: number) => {
    setData(nextData);
    setVersion(nextVersion);
    setConflict(null);
  }, []);

  const clearConflict = useCallback(() => setConflict(null), []);

  /**
   * Menjalankan mutasi dengan menyertakan `version` saat ini; otomatis mendeteksi
   * `409 VERSION_CONFLICT` dan menyimpannya ke state `conflict`.
   */
  const runMutation = useCallback(
    async <R,>(
      mutate: (currentVersion: number) => Promise<{ data: T; version: number; extra?: R }>,
    ): Promise<{ ok: true; data: T; version: number; extra?: R } | { ok: false; conflict: boolean; error: unknown }> => {
      setIsMutating(true);
      setConflict(null);
      try {
        const res = await mutate(version);
        setData(res.data);
        setVersion(res.version);
        return { ok: true, data: res.data, version: res.version, extra: res.extra };
      } catch (err) {
        if (err instanceof RakitApiError && err.isVersionConflict) {
          const info: VersionConflictState = {
            message: err.message,
            expectedVersion: err.expectedVersion,
            receivedVersion: err.receivedVersion ?? version,
          };
          setConflict(info);
          onConflict?.(info, err);
          return { ok: false, conflict: true, error: err };
        }
        return { ok: false, conflict: false, error: err };
      } finally {
        setIsMutating(false);
      }
    },
    [version, onConflict],
  );

  return {
    data,
    version,
    conflict,
    isMutating,
    syncFromServer,
    clearConflict,
    runMutation,
  };
}
