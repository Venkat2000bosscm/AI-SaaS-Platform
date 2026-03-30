"use client";

import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Check, Zap } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: 0,
    description: "Perfect for getting started",
    planId: null as string | null,
    cta: "Get Started",
    features: [
      "10 messages per day",
      "GPT-3.5 Turbo",
      "7-day chat history",
      "Community support",
    ],
  },
  {
    name: "Pro",
    price: 19,
    description: "For power users",
    planId: "pro",
    cta: "Upgrade to Pro",
    popular: true,
    features: [
      "Unlimited messages",
      "GPT-4o",
      "Unlimited chat history",
      "Priority support",
      "API access",
    ],
  },
  {
    name: "Enterprise",
    price: 99,
    description: "For teams and businesses",
    planId: "enterprise",
    cta: "Contact Sales",
    features: [
      "Everything in Pro",
      "Custom integrations",
      "SSO / SAML",
      "99.9% SLA",
      "Dedicated support",
      "Custom models",
    ],
  },
] as const;

export default function PricingPage() {
  const { isSignedIn, getToken } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  const handleCheckout = async (planId: string | null) => {
    if (!planId) {
      router.push("/sign-up");
      return;
    }
    if (!isSignedIn) {
      router.push("/sign-up");
      return;
    }
    setLoading(planId);
    try {
      const token = await getToken();
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/stripe/create-checkout-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ plan: planId }),
        }
      );
      if (!res.ok) throw new Error("Failed to create session");
      const data = await res.json();
      window.location.href = data.url;
    } catch (err) {
      console.error("Checkout error:", err);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white py-20 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full px-4 py-1.5 text-sm mb-6">
            <Zap className="w-3.5 h-3.5" />
            Simple pricing
          </div>
          <h1 className="text-4xl font-bold mb-4">Choose your plan</h1>
          <p className="text-gray-400 text-lg max-w-md mx-auto">
            Start free, upgrade when you need more. No hidden fees.
          </p>
        </div>

        {/* Plans */}
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex flex-col bg-gray-900 border rounded-2xl p-8 ${
                "popular" in plan && plan.popular
                  ? "border-blue-500 shadow-lg shadow-blue-500/10"
                  : "border-gray-800"
              }`}
            >
              {"popular" in plan && plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="mb-7">
                <h2 className="text-xl font-bold mb-1">{plan.name}</h2>
                <p className="text-gray-400 text-sm mb-5">{plan.description}</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">${plan.price}</span>
                  <span className="text-gray-400 text-sm">/month</span>
                </div>
              </div>

              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm">
                    <Check className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
                    <span className="text-gray-300">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleCheckout(plan.planId)}
                disabled={loading === plan.planId}
                className={`w-full py-3 rounded-xl font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                  "popular" in plan && plan.popular
                    ? "bg-blue-600 hover:bg-blue-500 text-white"
                    : "border border-gray-700 hover:border-gray-600 text-gray-300 hover:text-white hover:bg-gray-800"
                }`}
              >
                {loading === plan.planId ? "Redirecting..." : plan.cta}
              </button>
            </div>
          ))}
        </div>

        <p className="text-center text-gray-500 text-sm mt-10">
          All plans include a 14-day money-back guarantee. Cancel anytime.
        </p>
      </div>
    </div>
  );
}
