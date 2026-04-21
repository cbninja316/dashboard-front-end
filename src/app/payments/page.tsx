"use client";

import { useEffect, useState, useCallback } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { billingApi, paymentApi } from "@/lib/api/client";
import { useAuth } from "@/lib/hooks/useAuth";
import type { BillingItemDto, BillingPaymentDto } from "@/lib/types";
import { useRouter } from "next/navigation";
import {
  FileText, RefreshCw, Calendar, ChevronDown, ChevronUp,
  History, Building2, CreditCard,
} from "lucide-react";
import { CheckoutForm } from "@/components/payments/CheckoutForm";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

function formatDate(d: string | null) {
  if (!d) return null;
  return new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatDateTime(d: string) {
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

type TenantBilling = {
  tenantId: string;
  tenantName: string;
  items: BillingItemDto[];
};

type HistoryEntry = BillingPaymentDto & { tenantName: string };

export default function PaymentsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [tenantBillings, setTenantBillings] = useState<TenantBilling[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);

  // Checkout state
  const [checkingOut, setCheckingOut] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [checkoutTotal, setCheckoutTotal] = useState(0);
  const [initializingCheckout, setInitializingCheckout] = useState(false);

  const ownerTenants = user?.tenants.filter((t) => t.role === "Owner") ?? [];

  useEffect(() => {
    if (user && !user.isSuperAdmin && ownerTenants.length === 0) {
      router.replace("/schedule");
    }
  }, [user, ownerTenants.length, router]);

  const load = useCallback(() => {
    if (!user || ownerTenants.length === 0) return;
    setLoading(true);
    Promise.all(
      ownerTenants.map((t) =>
        Promise.all([
          billingApi.getItems(t.tenantId),
          billingApi.getHistory(t.tenantId),
        ]).then(([items, hist]) => ({
          tenantId: t.tenantId,
          tenantName: t.tenantName,
          items,
          hist: hist.map((p) => ({ ...p, tenantName: t.tenantName })),
        }))
      )
    )
      .then((results) => {
        setTenantBillings(results.map(({ tenantId, tenantName, items }) => ({ tenantId, tenantName, items })));
        const allHistory = results
          .flatMap((r) => r.hist)
          .sort((a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime());
        setHistory(allHistory);
      })
      .catch(() => setError("Failed to load billing information"))
      .finally(() => setLoading(false));
  }, [user, ownerTenants.length]);

  useEffect(() => { load(); }, [load]);

  const handleStartCheckout = async () => {
    setError("");
    setInitializingCheckout(true);
    try {
      const { clientSecret: cs, total } = await paymentApi.createIntent();
      setClientSecret(cs);
      setCheckoutTotal(total);
      setCheckingOut(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to start checkout";
      setError(msg);
    } finally {
      setInitializingCheckout(false);
    }
  };

  const handlePaymentSuccess = () => {
    setCheckingOut(false);
    setClientSecret(null);
    load();
  };

  const handleCancelCheckout = () => {
    setCheckingOut(false);
    setClientSecret(null);
  };

  const multiTenant = tenantBillings.length > 1;
  const grandTotal = tenantBillings.reduce((sum, tb) => sum + tb.items.reduce((s, i) => s + i.amount, 0), 0);
  const hasAnyItems = tenantBillings.some((tb) => tb.items.length > 0);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <FileText className="w-6 h-6 text-brand-red" />
        <h1 className="font-serif text-2xl font-bold text-brand-red">Payments</h1>
      </div>

      {error && (
        <p className="text-sm text-brand-red bg-brand-red-light px-3 py-2 rounded-lg">{error}</p>
      )}

      {!hasAnyItems ? (
        <div className="card p-10 text-center text-gray-400 text-sm">
          No outstanding payments. You're all caught up!
        </div>
      ) : (
        <div className="space-y-6">
          {/* Per-tenant breakdowns */}
          {tenantBillings.map((tb) => {
            if (tb.items.length === 0) return null;
            const tenantTotal = tb.items.reduce((s, i) => s + i.amount, 0);
            return (
              <div key={tb.tenantId} className="card overflow-hidden">
                {multiTenant && (
                  <div className="flex items-center gap-2 px-6 py-3 bg-gray-50 dark:bg-gray-700 border-b border-gray-200">
                    <Building2 className="w-4 h-4 text-gray-400" />
                    <span className="font-semibold text-sm text-gray-700">{tb.tenantName}</span>
                  </div>
                )}

                <div className="grid grid-cols-[1fr_9rem_10rem_8rem] gap-4 px-6 py-3 bg-gray-50 dark:bg-gray-700 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  <span>Description</span>
                  <span className="text-center">Frequency</span>
                  <span className="text-center">Due Date</span>
                  <span className="text-right">Amount</span>
                </div>

                {tb.items.map((item) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-[1fr_9rem_10rem_8rem] gap-4 px-6 py-4 border-b border-gray-100 last:border-0 items-center"
                  >
                    <span className="text-sm text-gray-900">{item.name}</span>
                    <div className="flex justify-center">
                      {item.isRecurring
                        ? <span className="inline-flex items-center gap-1 text-xs font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                            <RefreshCw className="w-3 h-3" /> Monthly
                          </span>
                        : <span className="text-xs text-gray-400">One-time</span>
                      }
                    </div>
                    <div className="flex justify-center">
                      {item.isRecurring && item.dueDate
                        ? <span className="inline-flex items-center gap-1 text-sm text-gray-700">
                            <Calendar className="w-3.5 h-3.5 text-gray-400" />
                            {formatDate(item.dueDate)}
                          </span>
                        : <span className="text-xs text-gray-400">—</span>
                      }
                    </div>
                    <span className="text-sm text-gray-900 font-medium text-right">
                      ${item.amount.toFixed(2)}
                    </span>
                  </div>
                ))}

                <div className="grid grid-cols-[1fr_9rem_10rem_8rem] gap-4 px-6 py-4 bg-gray-50 dark:bg-gray-700 border-t border-gray-200">
                  <span className="font-semibold text-gray-900">{multiTenant ? "Subtotal" : "Total Due"}</span>
                  <span /><span />
                  <span className="font-bold text-lg text-brand-red text-right">${tenantTotal.toFixed(2)}</span>
                </div>
              </div>
            );
          })}

          {/* Grand total + pay button */}
          <div className="card p-6">
            {checkingOut && clientSecret ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                  <h2 className="font-semibold text-gray-900">Payment Details</h2>
                  <span className="text-sm text-gray-500">
                    Total: <span className="font-bold text-gray-900">${checkoutTotal.toFixed(2)}</span>
                  </span>
                </div>
                <Elements
                  stripe={stripePromise}
                  options={{
                    clientSecret,
                    appearance: {
                      theme: "stripe",
                      variables: { colorPrimary: "#c0392b" },
                    },
                  }}
                >
                  <CheckoutForm
                    total={checkoutTotal}
                    onSuccess={handlePaymentSuccess}
                    onCancel={handleCancelCheckout}
                  />
                </Elements>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                {multiTenant ? (
                  <div>
                    <p className="text-sm text-gray-500">Grand Total Due</p>
                    <p className="text-2xl font-bold text-brand-red">${grandTotal.toFixed(2)}</p>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">Pay your outstanding balance in one step.</p>
                )}
                <button
                  onClick={handleStartCheckout}
                  disabled={initializingCheckout}
                  className="btn-primary flex items-center gap-2"
                >
                  <CreditCard className="w-4 h-4" />
                  {initializingCheckout ? "Loading…" : `Pay $${grandTotal.toFixed(2)}`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Payment History */}
      <div className="card overflow-hidden">
        <button
          onClick={() => setHistoryOpen((o) => !o)}
          className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-gray-500" />
            <span className="font-semibold text-gray-900">Payment History</span>
            {history.length > 0 && (
              <span className="text-xs bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">
                {history.length}
              </span>
            )}
          </div>
          {historyOpen
            ? <ChevronUp className="w-4 h-4 text-gray-400" />
            : <ChevronDown className="w-4 h-4 text-gray-400" />
          }
        </button>

        {historyOpen && (
          history.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-400 text-sm border-t border-gray-100">
              No payments recorded yet.
            </div>
          ) : (
            <>
              <div className={`grid gap-4 px-6 py-3 bg-gray-50 dark:bg-gray-700 border-t border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wide ${multiTenant ? "grid-cols-[1fr_8rem_9rem_10rem_10rem_9rem]" : "grid-cols-[1fr_8rem_9rem_10rem_10rem]"}`}>
                <span>Description</span>
                <span className="text-right">Amount</span>
                <span className="text-center">Frequency</span>
                <span className="text-center">Due Date</span>
                <span className="text-right">Date Paid</span>
                {multiTenant && <span>Site</span>}
              </div>
              {history.map((p) => (
                <div
                  key={p.id}
                  className={`grid gap-4 px-6 py-3 border-t border-gray-100 items-center ${multiTenant ? "grid-cols-[1fr_8rem_9rem_10rem_10rem_9rem]" : "grid-cols-[1fr_8rem_9rem_10rem_10rem]"}`}
                >
                  <span className="text-sm text-gray-700">{p.itemName}</span>
                  <span className="text-sm text-gray-900 font-medium text-right">${p.amountPaid.toFixed(2)}</span>
                  <div className="flex justify-center">
                    {p.isRecurring
                      ? <span className="inline-flex items-center gap-1 text-xs font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                          <RefreshCw className="w-3 h-3" /> Monthly
                        </span>
                      : <span className="text-xs text-gray-400">One-time</span>
                    }
                  </div>
                  <div className="flex justify-center">
                    {p.isRecurring && p.dueDate
                      ? <span className="inline-flex items-center gap-1 text-sm text-gray-600">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          {formatDate(p.dueDate)}
                        </span>
                      : <span className="text-xs text-gray-400">—</span>
                    }
                  </div>
                  <span className="text-sm text-gray-600 text-right">{formatDateTime(p.paidAt)}</span>
                  {multiTenant && <span className="text-xs text-gray-500 truncate">{p.tenantName}</span>}
                </div>
              ))}
            </>
          )
        )}
      </div>
    </div>
  );
}
