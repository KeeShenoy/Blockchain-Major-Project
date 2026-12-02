import { useState } from "react";
import { AlertTriangle, CheckCircle2, CircleDashed, Loader2, XCircle } from "lucide-react";

export function Card({ title, icon: Icon, children, className = "" }) {
  return (
    <section className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
      {title && (
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
          {Icon && <Icon className="h-4 w-4" />}
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}

const TONES = {
  ok: { icon: CheckCircle2, className: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  fail: { icon: XCircle, className: "bg-rose-50 text-rose-700 ring-rose-200" },
  warn: { icon: AlertTriangle, className: "bg-amber-50 text-amber-800 ring-amber-200" },
  idle: { icon: CircleDashed, className: "bg-slate-100 text-slate-600 ring-slate-200" },
};

/** A status label that never relies on color alone: it always carries an icon and text. */
export function Status({ tone = "idle", children }) {
  const { icon: Icon, className } = TONES[tone];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${className}`}>
      <Icon className="h-3.5 w-3.5" />
      {children}
    </span>
  );
}

export function Field({ label, children, mono = false }) {
  return (
    <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className={`text-sm text-slate-900 sm:text-right ${mono ? "break-all font-mono text-xs" : "font-medium"}`}>
        {children}
      </dd>
    </div>
  );
}

export function Fields({ children }) {
  return <dl className="divide-y divide-slate-100">{children}</dl>;
}

export function Button({ children, onClick, disabled, busy, variant = "primary", icon: Icon }) {
  const styles = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-indigo-300",
    secondary: "bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50 disabled:text-slate-400",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || busy}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed ${styles[variant]}`}
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : Icon && <Icon className="h-4 w-4" />}
      {children}
    </button>
  );
}

export function Message({ result }) {
  if (!result) return null;
  if (result.ok) return null;
  return (
    <div className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-800 ring-1 ring-rose-200">
      <p className="font-medium">{result.error}</p>
      {result.detail && <p className="mt-1 font-mono text-xs text-rose-700">{result.detail}</p>}
    </div>
  );
}

/** A button that changes state outside the browser, behind an explicit confirmation. */
export function ConfirmButton({ label, description, onConfirm, disabled, icon }) {
  const [open, setOpen] = useState(false);
  const [running, setRunning] = useState(false);
  const confirm = async () => {
    setRunning(true);
    await onConfirm();
    setRunning(false);
    setOpen(false);
  };
  return (
    <>
      <Button variant="secondary" icon={icon} onClick={() => setOpen(true)} disabled={disabled}>
        {label}
      </Button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-900">{label}?</h3>
            <p className="mt-2 text-sm text-slate-600">{description}</p>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setOpen(false)} disabled={running}>
                Cancel
              </Button>
              <Button onClick={confirm} busy={running}>
                Confirm
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function Steps({ steps }) {
  return (
    <ol className="flex flex-wrap items-center gap-2">
      {steps.map((step, index) => (
        <li key={step} className="flex items-center gap-2">
          <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-800 ring-1 ring-indigo-100">
            {step}
          </span>
          {index < steps.length - 1 && <span className="text-slate-400">→</span>}
        </li>
      ))}
    </ol>
  );
}
