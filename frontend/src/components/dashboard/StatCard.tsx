import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  icon: LucideIcon;
  value: number;
  label: string;
}

export default function StatCard({ icon: Icon, value, label }: StatCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-white p-3 sm:flex-row sm:items-center sm:gap-4 sm:rounded-2xl sm:p-6">
      <span className="hidden h-11 w-11 shrink-0 place-items-center rounded-xl bg-sage sm:grid">
        <Icon className="h-5 w-5 text-ink" strokeWidth={1.5} aria-hidden />
      </span>
      <div>
        <p className="font-serif text-2xl text-ink sm:text-3xl">{value}</p>
        <p className="mt-1 text-[10px] text-muted sm:text-[13px]">{label}</p>
      </div>
    </div>
  );
}
