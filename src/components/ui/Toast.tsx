import { CircleCheck, CircleX, Info } from 'lucide-react';
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { cn } from '../../lib/cn';

export type ToastTone = 'success' | 'error' | 'info';
export type ShowToast = (message: string, options?: { tone?: ToastTone; duration?: number }) => void;

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

const ToastContext = createContext<ShowToast | null>(null);

const toneStyle: Record<ToastTone, string> = {
  success: 'bg-accent-700 text-white',
  error: 'bg-danger-700 text-white',
  info: 'bg-primary text-white',
};

/** Roep `const toast = useToast(); toast('Opgeslagen')` aan, of `toast('Mislukt', { tone: 'error' })`. */
export function useToast(): ShowToast {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast moet binnen <ToastProvider> worden gebruikt');
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const show = useCallback<ShowToast>((message, options) => {
    const id = nextId.current++;
    const tone = options?.tone ?? 'success';
    setToasts((list) => [...list.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((list) => list.filter((t) => t.id !== id));
    }, options?.duration ?? 3500);
  }, []);

  const value = useMemo(() => show, [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--nav-h)+env(safe-area-inset-bottom)+1.5rem)] z-[60] mx-auto flex w-full max-w-[430px] flex-col items-stretch gap-2 px-4"
        role="region"
        aria-label="Meldingen"
      >
        {toasts.map((t) => {
          const Icon = t.tone === 'success' ? CircleCheck : t.tone === 'error' ? CircleX : Info;
          return (
            <div
              key={t.id}
              role={t.tone === 'error' ? 'alert' : 'status'}
              className={cn(
                'anim-toast-in pointer-events-auto flex items-center gap-3 rounded-card px-4 py-3 shadow-lg',
                toneStyle[t.tone],
              )}
            >
              <Icon size={20} aria-hidden className="shrink-0" />
              <p className="font-medium">{t.message}</p>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
