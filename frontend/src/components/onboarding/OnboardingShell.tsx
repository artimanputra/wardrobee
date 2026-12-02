import type { ReactNode } from "react";
import { Check, Lock } from "lucide-react";
import Logo from "../ui/Logo";
import { steps } from "@/lib/onboarding";

interface OnboardingShellProps {
  /** Zero-based index of the current step. */
  step: number;
  title: string;
  subtitle: ReactNode;
  children: ReactNode;
  footer: ReactNode;
}

export default function OnboardingShell({ step, title, subtitle, children, footer }: OnboardingShellProps) {
  return (
    <div className="min-h-screen bg-ivory px-4 py-6 sm:px-8 lg:px-10 lg:py-10">
      <header className="flex items-center justify-between">
        <Logo />
        <p className="hidden text-xs text-muted sm:block">Your wardrobe, your pace.</p>
      </header>

      <div className="mx-auto mt-8 grid max-w-[1120px] gap-10 lg:mt-12 lg:grid-cols-[260px_1fr] lg:gap-12">
        <aside className="hidden lg:block">
          <ol className="space-y-6">
            {steps.map((label, i) => {
              const done = i < step;
              const current = i === step;
              return (
                <li key={label} className="flex items-center gap-4" aria-current={current ? "step" : undefined}>
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs ${
                      current ? "bg-rose text-white" : done ? "bg-sage text-sage-dark" : "bg-white text-muted"
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" aria-label="Done" /> : i + 1}
                  </span>
                  <span className={`text-sm ${current ? "font-semibold text-ink" : done ? "text-ink" : "text-muted"}`}>
                    {label}
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="mt-6 flex items-center gap-2 text-[11px] text-muted">
            <Lock className="h-3.5 w-3.5" aria-hidden /> Only you can see your wardrobe.
          </p>
        </aside>

        <main className="rounded-2xl bg-white p-5 shadow-[0_20px_50px_-40px_rgba(48,44,41,0.35)] sm:p-9">
          <div className="grid grid-cols-5 gap-1.5" aria-hidden>
            {steps.map((label, i) => (
              <span key={label} className={`h-[3px] rounded-full ${i <= step ? "bg-rose" : "bg-line"}`} />
            ))}
          </div>
          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.08em] text-rose">
            Getting to know you · {step + 1} / {steps.length}
          </p>
          <h1 className="mt-6 font-serif text-3xl text-ink sm:text-[2.6rem] sm:leading-tight">{title}</h1>
          <p className="mt-5 text-sm text-muted sm:text-[15px]">{subtitle}</p>
          <div className="mt-6">{children}</div>
          <div className="mt-6 flex items-center justify-between gap-3">{footer}</div>
        </main>
      </div>
    </div>
  );
}
