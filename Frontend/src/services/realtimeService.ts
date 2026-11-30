/**
 * ─────────────────────────────────────────────────────────────────────────────
 * ARCHIVO: Frontend/src/services/realtimeService.ts
 * QUÉ ES: Cliente de eventos en tiempo real (Server-Sent Events / SSE).
 *         Mantiene una conexión abierta y ligera con el backend (/api/events).
 *         Cuando el backend emite:
 *           - 'products_updated' -> La Landing Page / Catálogo actualizan sus productos.
 *           - 'orders_updated'   -> El Panel Admin actualiza la lista de pedidos y badge.
 *         También sincroniza automáticamente cuando el usuario regresa a la pestaña.
 *
 *         NOTA: Cuando el backend no está disponible, se detiene automáticamente
 *         después de maxRetries intentos y NO sigue intentando conectar.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const API_BASE_URL =
  (import.meta as any).env?.VITE_API_URL || 'http://localhost:4000/api';

type Listener = () => void;

class RealtimeClient {
  private es: EventSource | null = null;
  private listeners: Map<string, Set<Listener>> = new Map();
  private reconnectTimer: any = null;
  private isConnecting = false;
  private consecutiveFailures = 0;
  private hasEverConnected = false;
  /** Backend nunca respondió y se agotaron los reintentos — no conectar más. */
  private permanentlyDisabled = false;
  private windowEventsInitialized = false;
  /** Reintentos máximos cuando el backend no responde antes de rendirse. */
  private readonly maxRetries = 2;

  private connect() {
    if (typeof window === 'undefined') return;
    // Si ya se rindió, no intentar más
    if (this.permanentlyDisabled) return;
    if (this.es && (this.es.readyState === EventSource.OPEN || this.es.readyState === EventSource.CONNECTING)) {
      return;
    }

    try {
      this.isConnecting = true;
      this.es = new EventSource(`${API_BASE_URL}/events`);

      this.es.addEventListener('products_updated', () => {
        this.emit('products_updated');
      });

      this.es.addEventListener('orders_updated', () => {
        this.emit('orders_updated');
      });

      this.es.onopen = () => {
        this.isConnecting = false;
        this.consecutiveFailures = 0;
        this.hasEverConnected = true;
      };

      this.es.onerror = () => {
        this.isConnecting = false;
        // Cerrar inmediatamente para evitar que el navegador reintente por su cuenta
        if (this.es) {
          this.es.close();
          this.es = null;
        }
        this.consecutiveFailures += 1;
        clearTimeout(this.reconnectTimer);
        if (this.consecutiveFailures < this.maxRetries) {
          const delay = 5000 * this.consecutiveFailures;
          this.reconnectTimer = setTimeout(() => this.connect(), delay);
        } else if (!this.hasEverConnected) {
          // Backend nunca estuvo disponible — desactivar permanentemente
          this.permanentlyDisabled = true;
        }
      };
    } catch (e) {
      this.isConnecting = false;
      this.consecutiveFailures += 1;
      clearTimeout(this.reconnectTimer);
      if (this.consecutiveFailures < this.maxRetries) {
        this.reconnectTimer = setTimeout(() => this.connect(), 6000);
      } else if (!this.hasEverConnected) {
        this.permanentlyDisabled = true;
      }
    }
  }

  private initWindowEvents() {
    if (typeof window === 'undefined' || this.windowEventsInitialized) return;
    this.windowEventsInitialized = true;
    // Si el usuario cambia de pestaña y vuelve, sincronizamos de inmediato
    // SOLO si el backend alguna vez respondió (hasEverConnected)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.hasEverConnected) {
        if (!this.es || this.es.readyState === EventSource.CLOSED) {
          this.consecutiveFailures = 0;
          this.permanentlyDisabled = false;
          this.connect();
        }
        this.emit('products_updated');
        this.emit('orders_updated');
      }
    });
  }

  /**
   * Suscribe un callback a un evento en tiempo real.
   * Retorna una función para cancelar la suscripción.
   */
  on(event: 'products_updated' | 'orders_updated', callback: Listener): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);

    if (!this.es && !this.isConnecting) {
      this.connect();
      this.initWindowEvents();
    }

    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }

  private emit(event: string) {
    const set = this.listeners.get(event);
    if (!set) return;
    for (const fn of set) {
      try {
        fn();
      } catch (err) {
        console.error(`Error en listener de realtime [${event}]:`, err);
      }
    }
  }
}

export const realtime = new RealtimeClient();
