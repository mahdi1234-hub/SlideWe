"use client";
import { Sparkles, Check } from "lucide-react";

export default function BillingPage() {
  const plans = [
    {
      name: "Free",
      price: "$0",
      active: true,
      features: ["10 AI tokens/day", "29 templates", "Pinecone memory", "3 decks"],
    },
    {
      name: "Pro",
      price: "$19",
      features: ["200 AI tokens/day", "Unlimited decks", "Veo3 video", "Team sharing"],
    },
    {
      name: "Team",
      price: "$49",
      features: ["Unlimited tokens", "Everything in Pro", "SSO", "Priority support"],
    },
  ];

  return (
    <div className="h-full w-full overflow-y-auto px-8 py-6">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5" />
        <h1 className="text-xl font-semibold">Upgrade</h1>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Billing is not yet available in this preview. Thanks for trying SlideWe.
      </p>
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {plans.map((p) => (
          <div
            key={p.name}
            className="flex flex-col rounded-xl border bg-background p-5 shadow-sm"
          >
            <div className="text-sm font-semibold">{p.name}</div>
            <div className="mt-1 text-3xl font-semibold">
              {p.price}
              <span className="text-sm font-normal text-muted-foreground">
                /mo
              </span>
            </div>
            <ul className="mt-4 flex flex-1 flex-col gap-2 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  {f}
                </li>
              ))}
            </ul>
            <button
              disabled
              className="mt-6 rounded-md bg-primary py-2 text-sm text-primary-foreground disabled:opacity-60"
            >
              {p.active ? "Current plan" : "Coming soon"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
