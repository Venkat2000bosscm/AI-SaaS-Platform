import { Check } from "lucide-react";

interface PricingCardProps {
  name: string;
  price: number;
  description: string;
  features: readonly string[];
  popular?: boolean;
  cta: string;
  loading?: boolean;
  onSelect: () => void;
}

export function PricingCard({
  name,
  price,
  description,
  features,
  popular,
  cta,
  loading,
  onSelect,
}: PricingCardProps) {
  return (
    <div
      className={`relative flex flex-col bg-gray-900 border rounded-2xl p-8 ${
        popular ? "border-blue-500 shadow-lg shadow-blue-500/10" : "border-gray-800"
      }`}
    >
      {popular && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
          <span className="bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
            Most Popular
          </span>
        </div>
      )}

      <div className="mb-7">
        <h2 className="text-xl font-bold mb-1">{name}</h2>
        <p className="text-gray-400 text-sm mb-5">{description}</p>
        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-bold">${price}</span>
          <span className="text-gray-400 text-sm">/month</span>
        </div>
      </div>

      <ul className="space-y-3 mb-8 flex-1">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-3 text-sm">
            <Check className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
            <span className="text-gray-300">{feature}</span>
          </li>
        ))}
      </ul>

      <button
        onClick={onSelect}
        disabled={loading}
        className={`w-full py-3 rounded-xl font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
          popular
            ? "bg-blue-600 hover:bg-blue-500 text-white"
            : "border border-gray-700 hover:border-gray-600 text-gray-300 hover:text-white hover:bg-gray-800"
        }`}
      >
        {loading ? "Redirecting..." : cta}
      </button>
    </div>
  );
}
