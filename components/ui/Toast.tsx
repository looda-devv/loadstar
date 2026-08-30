"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

type ToastKind = "success" | "error" | "info";
type Toast = { id: number; kind: ToastKind; message: string };

const ToastContext = createContext<(message: string, kind?: ToastKind) => void>(() => {});

/** Fire a transient toast from anywhere inside the dashboard tree. */
export function useToast() {
  return useContext(ToastContext);
}

const kindStyles: Record<ToastKind, { border: string; text: string; icon: string }> = {
  success: { border: "border-online/50", text: "text-online", icon: "M20 6L9 17l-5-5" },
  error: { border: "border-live/50", text: "text-live", icon: "M12 8v5m0 3.5v.5M10.3 3.9L2.4 17.1A1.9 1.9 0 004 20h16a1.9 1.9 0 001.6-2.9L13.7 3.9a1.9 1.9 0 00-3.4 0z" },
  info: { border: "border-signal/50", text: "text-signal", icon: "M12 16v-5m0-3.5v-.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
};

function ToastCard({ toast, onDismiss }: { toast: Toast; onDismiss: (id: number) => void }) {
  const style = kindStyles[toast.kind];
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const hide = setTimeout(() => setLeaving(true), 3600);
    const remove = setTimeout(() => onDismiss(toast.id), 3900);
    return () => {
      clearTimeout(hide);
      clearTimeout(remove);
    };
  }, [toast.id, onDismiss]);

  return (
    <div
      role="status"
      className={`panel ${style.border} flex items-start gap-3 px-4 py-3 pr-10 shadow-lift transition-all duration-300 ${
        leaving ? "translate-x-4 opacity-0" : "animate-toast-in"
      }`}
    >
      <svg className={`mt-0.5 h-4 w-4 shrink-0 ${style.text}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={style.icon} />
      </svg>
      <p className="text-sm text-mist">{toast.message}</p>
      <button
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="absolute right-2 top-2 icon-btn h-6 w-6"
      >
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>
      {/* Countdown bar draining toward auto-dismiss. */}
      <span
        className={`absolute bottom-0 left-0 h-0.5 origin-left ${style.text.replace("text-", "bg-")}`}
        style={{ animation: "toast-drain 3.6s linear forwards", width: "100%" }}
      />
    </div>
  );
}

export default function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const push = useCallback((message: string, kind: ToastKind = "info") => {
    setToasts((t) => [...t.slice(-2), { id: Date.now() + Math.random(), kind, message }]);
  }, []);

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastCard toast={t} onDismiss={dismiss} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
