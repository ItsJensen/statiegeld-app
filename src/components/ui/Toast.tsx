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

// Donkere pil voor alle tonen; de toon zit in het icoon (kleur én vorm), de tekst is altijd wit op ink.
const toneIcon: Record<ToastTone, string> = {
  success: 'text-accent',
  error: 'text-danger',
  info: 'text-white',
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
        className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--nav-h)+12px)] z-(--z-toast) mx-auto flex w-full max-w-[430px] flex-col items-center gap-2 px-5"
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
                'anim-toast-in pointer-events-auto flex max-w-full items-center gap-2.5 rounded-[22px] bg-ink py-3 pr-5 pl-4 text-white shadow-float',
              )}
            >
              <Icon size={20} aria-hidden className={cn('shrink-0', toneIcon[t.tone])} />
              <p className="text-[15px] leading-snug font-medium">{t.message}</p>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
