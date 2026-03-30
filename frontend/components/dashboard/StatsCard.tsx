import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  iconClassName?: string;
  iconBgClassName?: string;
}

export function StatsCard({
  label,
  value,
  icon: Icon,
  iconClassName = "text-blue-400",
  iconBgClassName = "bg-blue-500/10",
}: StatsCardProps) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${iconBgClassName}`}>
        <Icon className={`w-4 h-4 ${iconClassName}`} />
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-gray-500 text-xs mt-1">{label}</p>
    </div>
  );
}
