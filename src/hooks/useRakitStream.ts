import { useEffect, useRef, useState } from 'react';

export type StreamStatus = 'idle' | 'connecting' | 'open' | 'reconnecting' | 'closed';

export interface UseRakitStreamOptions<T = unknown> {
  /** URL endpoint SSE (misal `/api/v1/kds/stream` atau `/api/v1/t/:slug/orders/:uuid/events`). */
  url: string | null;
  /** Daftar nama event SSE yang didengarkan (misal `['order.queued', 'order.updated']`). */
  events?: string[];
  /** Opsional fetcher tiket sekali pakai (`POST /api/v1/kds/stream-ticket`), cocok dengan `SseTicketStore` di Rust. */
  getTicket?: () => Promise<string>;
  /** Aktifkan koneksi SSE (default `true`). */
  enabled?: boolean;
  /** Kirim `HttpOnly Cookie` saat membuka `EventSource` (default `true`). */
  withCredentials?: boolean;
  /** Jeda awal reconnect dalam ms (default `1000`, backoff hingga 15 detik). */
  initialRetryMs?: number;
  /** Callback setiap menerima event JSON valid. */
  onEvent: (eventName: string, data: T) => void;
  /** Opsional factory EventSource untuk testing. */
  eventSourceFactory?: (url: string, init?: EventSourceInit) => EventSource;
}

/**
 * Hook SSE (*Server-Sent Events*) lengkap dengan *short-lived ticket* dan *exponential backoff auto-reconnect*.
 */
export function useRakitStream<T = unknown>({
  url,
  events = ['message'],
  getTicket,
  enabled = true,
  withCredentials = true,
  initialRetryMs = 1000,
  onEvent,
  eventSourceFactory,
}: UseRakitStreamOptions<T>) {
  const [status, setStatus] = useState<StreamStatus>(enabled && url ? 'connecting' : 'idle');
  const onEventRef = useRef(onEvent);
  const getTicketRef = useRef(getTicket);
  const eventsKey = events.join(',');

  useEffect(() => {
    onEventRef.current = onEvent;
  }, [onEvent]);

  useEffect(() => {
    getTicketRef.current = getTicket;
  }, [getTicket]);

  useEffect(() => {
    if (!enabled || !url) {
      setStatus('idle');
      return;
    }

    let cancelled = false;
    let source: EventSource | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let attempt = 0;

    const eventNames = eventsKey.split(',').filter(Boolean);

    const connect = async () => {
      if (cancelled) return;
      setStatus(attempt === 0 ? 'connecting' : 'reconnecting');

      let finalUrl = url;
      if (getTicketRef.current) {
        try {
          const ticket = await getTicketRef.current();
          if (cancelled) return;
          const sep = finalUrl.includes('?') ? '&' : '?';
          finalUrl = `${finalUrl}${sep}ticket=${encodeURIComponent(ticket)}`;
        } catch {
          scheduleReconnect();
          return;
        }
      }

      const createEs =
        eventSourceFactory ??
        ((u: string, init?: EventSourceInit) => new EventSource(u, init));

      source = createEs(finalUrl, { withCredentials });

      source.onopen = () => {
        if (cancelled) return;
        attempt = 0;
        setStatus('open');
      };

      for (const name of eventNames) {
        source.addEventListener(name, (rawEvent) => {
          const msg = rawEvent as MessageEvent<string>;
          try {
            const parsed = JSON.parse(msg.data) as T;
            onEventRef.current(name, parsed);
          } catch {
            onEventRef.current(name, msg.data as unknown as T);
          }
        });
      }

      source.onerror = () => {
        if (cancelled) return;
        source?.close();
        source = null;
        scheduleReconnect();
      };
    };

    const scheduleReconnect = () => {
      if (cancelled) return;
      attempt += 1;
      setStatus('reconnecting');
      const delay = Math.min(15_000, initialRetryMs * Math.pow(2, attempt - 1));
      retryTimer = setTimeout(() => {
        void connect();
      }, delay);
    };

    void connect();

    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
      source?.close();
      setStatus('closed');
    };
  }, [url, enabled, withCredentials, initialRetryMs, eventsKey, eventSourceFactory]);

  return { status };
}
