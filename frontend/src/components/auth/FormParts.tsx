"use client";

import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

export function GoogleButton() {
  return (
    <button
      type="button"
      className="mt-6 inline-flex items-center gap-2.5 rounded-lg border border-line bg-white px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-rose/50 active:scale-[0.98]"
    >
      <span className="font-bold" aria-hidden>
        G
      </span>
      Continue with Google
    </button>
  );
}

export function OrDivider() {
  return (
    <div className="my-7 flex items-center gap-4 text-[11px] text-muted" role="separator">
      <span className="h-px flex-1 bg-line" />
      or with email
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

const inputClass =
  "w-full rounded-lg border bg-white px-3.5 py-3 text-sm text-ink placeholder:text-muted/70 outline-none transition-colors focus:border-rose focus:ring-2 focus:ring-rose/20";

export function Field({ label, error, hint, id, ...props }: FieldProps) {
  return (
    <div className="mb-6">
      <label htmlFor={id} className="mb-2 block text-xs font-semibold text-ink">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error || hint ? `${id}-msg` : undefined}
        className={`${inputClass} ${error ? "border-red-400" : "border-line"}`}
        {...props}
      />
      <FieldMessage id={`${id}-msg`} error={error} hint={hint} />
    </div>
  );
}

export function PasswordField({ label, error, hint, id, ...props }: FieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="mb-6">
      <label htmlFor={id} className="mb-2 block text-xs font-semibold text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={!!error}
          aria-describedby={error || hint ? `${id}-msg` : undefined}
          className={`${inputClass} pr-11 ${error ? "border-red-400" : "border-line"}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 grid w-11 place-items-center text-ink/80 hover:text-rose"
        >
          {visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
        </button>
      </div>
      <FieldMessage id={`${id}-msg`} error={error} hint={hint} />
    </div>
  );
}

function FieldMessage({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  if (!error && !hint) return null;
  return (
    <p id={id} className={`mt-3 text-[11px] ${error ? "text-red-500" : "text-muted"}`}>
      {error ?? hint}
    </p>
  );
}

interface CheckboxProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}

export function Checkbox({ id, checked, onChange, children }: CheckboxProps) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center gap-3 text-xs text-ink">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 shrink-0 cursor-pointer rounded accent-rose"
      />
      <span>{children}</span>
    </label>
  );
}

export function SubmitButton({ children, loading }: { children: ReactNode; loading?: boolean }) {
  return (
    <button
      type="submit"
      disabled={loading}
      aria-busy={loading}
      className="mt-7 inline-flex items-center gap-2 rounded-lg bg-rose px-5 py-3 text-sm font-medium text-ink transition-all hover:bg-rose-dark hover:text-white active:scale-[0.98] disabled:opacity-60"
    >
      {children}
    </button>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-600">
      {message}
    </p>
  );
}

export function PrivacyNote() {
  return (
    <p className="mt-6 flex items-center gap-2 text-[11px] text-muted">
      <Lock className="h-3.5 w-3.5" aria-hidden /> Only you can see your wardrobe.
    </p>
  );
}
