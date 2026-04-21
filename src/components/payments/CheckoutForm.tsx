"use client";

import { useState } from "react";
import { useStripe, useElements, PaymentElement } from "@stripe/react-stripe-js";
import { paymentApi } from "@/lib/api/client";
import { CreditCard, Lock } from "lucide-react";

interface CheckoutFormProps {
  total: number;
  onSuccess: () => void;
  onCancel: () => void;
}

export function CheckoutForm({ total, onSuccess, onCancel }: CheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setSubmitting(true);
    setError("");

    const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.href,
      },
      redirect: "if_required",
    });

    if (stripeError) {
      setError(stripeError.message ?? "Payment failed. Please try again.");
      setSubmitting(false);
      return;
    }

    if (paymentIntent?.status === "succeeded") {
      try {
        await paymentApi.confirmPayment(paymentIntent.id);
        onSuccess();
      } catch {
        setError("Payment processed but failed to record. Please contact support.");
      }
    } else {
      setError("Payment was not completed. Please try again.");
    }

    setSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="rounded-xl border border-gray-200 p-4 bg-white dark:bg-gray-800 dark:border-gray-600">
        <PaymentElement
          options={{
            layout: "tabs",
          }}
        />
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">{error}</p>
      )}

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="btn-secondary"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting || !stripe || !elements}
          className="btn-primary flex items-center gap-2 min-w-44 justify-center"
        >
          <CreditCard className="w-4 h-4" />
          {submitting ? "Processing…" : `Pay $${total.toFixed(2)}`}
        </button>
      </div>

      <div className="flex items-center justify-center gap-1.5 text-xs text-gray-400">
        <Lock className="w-3 h-3" />
        Secured by Stripe
      </div>
    </form>
  );
}
