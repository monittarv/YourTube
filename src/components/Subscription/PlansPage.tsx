"use client";

import { useEffect, useState } from "react";
import axiosInstance from "@/lib/axiosinstance";

// Feature 3: subscription upgrade with Razorpay test payments.
//
// npm install (frontend has no new deps - Razorpay Checkout loads via script tag below)
//
// Add this <script> to your pages/_document.tsx <Head>, OR let this
// component inject it dynamically (done below) if you'd rather not touch _document.

declare global {
  interface Window {
    Razorpay: any;
  }
}

const PLANS = [
  { id: "free", name: "Free", price: 0, perks: ["Limited premium videos", "Standard watch time"] },
  { id: "bronze", name: "Bronze", price: 99, perks: ["1080p downloads", "3 downloads/day"] },
  { id: "silver", name: "Silver", price: 199, perks: ["7 downloads/day", "Ad-free viewing"] },
  { id: "gold", name: "Gold", price: 349, perks: ["Unlimited downloads", "Ad-free", "Longer watch time"] },
];

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function PlansPage({ userId, userEmail, currentPlan }: { userId: string; userEmail: string; currentPlan: string }) {
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  useEffect(() => {
    loadRazorpayScript();
  }, []);

  const handleUpgrade = async (planId: string) => {
    if (planId === "free" || planId === currentPlan) return;
    setLoadingPlan(planId);

    try {
      const ok = await loadRazorpayScript();
      if (!ok) throw new Error("Razorpay SDK failed to load");

      const { data } = await axiosInstance.post("/payment/create-order", {
        plan: planId,
      });

      const options = {
        key: data.keyId,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "Your-Tube",
        description: `Upgrade to ${planId}`,
        order_id: data.order.id,
        prefill: { email: userEmail },
        handler: async (response: any) => {
          await axiosInstance.post("/payment/verify", {
            userId,
            plan: planId,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          alert(`Upgraded to ${planId}! Check your email for the invoice.`);
          window.location.reload();
        },
        theme: { color: "#dc2626" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
      alert("Something went wrong starting the payment.");
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4">
      {PLANS.map((plan) => (
        <div
          key={plan.id}
          className={`border rounded-lg p-4 flex flex-col ${
            currentPlan === plan.id ? "border-red-600 ring-1 ring-red-600" : "border-gray-200"
          }`}
        >
          <h3 className="text-lg font-semibold">{plan.name}</h3>
          <p className="text-2xl font-bold my-2">
            {plan.price === 0 ? "Free" : `₹${plan.price}/mo`}
          </p>
          <ul className="text-sm text-gray-600 flex-1 space-y-1 mb-4">
            {plan.perks.map((perk) => (
              <li key={perk}>• {perk}</li>
            ))}
          </ul>
          <button
            onClick={() => handleUpgrade(plan.id)}
            disabled={plan.id === "free" || currentPlan === plan.id || loadingPlan === plan.id}
            className="bg-red-600 text-white rounded-md py-2 text-sm disabled:opacity-50"
          >
            {currentPlan === plan.id
              ? "Current Plan"
              : loadingPlan === plan.id
              ? "Processing..."
              : "Upgrade"}
          </button>
        </div>
      ))}
    </div>
  );
}

// Razorpay TEST mode card for demoing to your evaluator:
// Card number: 4111 1111 1111 1111, any future expiry, any CVV, any name.
