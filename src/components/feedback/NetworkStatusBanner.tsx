import { useEffect, useState } from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface NetworkStatusBannerProps {
  /** Override opsional untuk testing atau status koneksi SSE custom. */
  isOnlineOverride?: boolean;
  offlineMessage?: string;
  reconnectedMessage?: string;
  className?: string;
}

/**
 * Banner reliabilitas jaringan otomatis (krusial untuk layar tablet KDS & Kasir):
 * muncul segera saat WiFi/internet putus dan menampilkan konfirmasi singkat saat tersambung kembali.
 */
export function NetworkStatusBanner({
  isOnlineOverride,
  offlineMessage = 'Koneksi internet terputus — mencoba menyambung ulang...',
  reconnectedMessage = 'Koneksi kembali tersambung.',
  className,
}: NetworkStatusBannerProps) {
  const [browserOnline, setBrowserOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );
  const [showReconnected, setShowReconnected] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const handleOffline = () => {
      setBrowserOnline(false);
      setShowReconnected(false);
    };
    const handleOnline = () => {
      setBrowserOnline(true);
      setShowReconnected(true);
      timer = setTimeout(() => setShowReconnected(false), 3000);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      if (timer) clearTimeout(timer);
    };
  }, []);

  const isOnline = isOnlineOverride ?? browserOnline;

  if (isOnline && !showReconnected) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="assertive"
      className={cn(
        'flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white',
        isOnline ? 'bg-emerald-600' : 'bg-red-600',
        className,
      )}
    >
      {isOnline ? (
        <Wifi className="h-4 w-4 shrink-0" />
      ) : (
        <WifiOff className="h-4 w-4 shrink-0" />
      )}
      <span>{isOnline ? reconnectedMessage : offlineMessage}</span>
    </div>
  );
}
