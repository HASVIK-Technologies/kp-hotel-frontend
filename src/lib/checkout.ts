"use client";

import type { GatewaySession } from "@/types/api";

interface RazorpaySuccess {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}
interface RazorpayInstance {
  open: () => void;
}
declare global {
  interface Window {
    Cashfree?: (o: { mode: "sandbox" | "production" }) => { checkout: (o: { paymentSessionId: string; redirectTarget?: string }) => Promise<unknown> };
    Razorpay?: new (o: Record<string, unknown>) => RazorpayInstance;
  }
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Couldn't load the payment page. Please check your connection."));
    document.head.appendChild(s);
  });
}

/** Where every provider ends up: the server re-verifies the order with the gateway, so nothing here is trusted. */
const returnUrl = (orderId: string) => `/payment/return?order_id=${encodeURIComponent(orderId)}`;

/** Thrown when the guest closes the Razorpay window without paying. The booking stays held, so they can simply try again. */
export class CheckoutDismissed extends Error {
  constructor() {
    super("Payment was cancelled. Your room is still held for a few minutes, so you can try again.");
  }
}

function openRazorpay(s: GatewaySession): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!window.Razorpay || !s.keyId) return reject(new Error("Payment SDK unavailable"));
    const rzp = new window.Razorpay({
      key: s.keyId,
      order_id: s.paymentSessionId,
      amount: s.amountPaise,
      currency: "INR",
      name: "Hotel KP & Restaurant",
      description: s.description,
      prefill: s.prefill ? { name: s.prefill.name, email: s.prefill.email, contact: s.prefill.contact } : undefined,
      theme: { color: "#1f3d33" },
      // The signature the SDK returns is deliberately ignored: the server re-reads the order from Razorpay.
      handler: (_r: RazorpaySuccess) => {
        window.location.href = returnUrl(s.orderId);
        resolve();
      },
      modal: { ondismiss: () => reject(new CheckoutDismissed()), confirm_close: true },
    });
    rzp.open();
  });
}

/**
 * Hands the customer to the payment gateway's secure checkout (cards, UPI, net banking, wallets).
 * Sensitive payment data is entered on the gateway's page / iframe, never on ours.
 * In `mock` mode (local dev) we route to a built-in simulator instead.
 */
export async function startCheckout(s: GatewaySession) {
  if (s.mode === "mock") {
    window.location.href = `/payment/mock?order_id=${encodeURIComponent(s.orderId)}`;
    return;
  }
  if (s.provider === "razorpay") {
    await loadScript("https://checkout.razorpay.com/v1/checkout.js");
    return openRazorpay(s);
  }
  await loadScript("https://sdk.cashfree.com/js/v3/cashfree.js");
  if (!window.Cashfree) throw new Error("Payment SDK unavailable");
  const cf = window.Cashfree({ mode: s.mode as "sandbox" | "production" });
  await cf.checkout({ paymentSessionId: s.paymentSessionId, redirectTarget: "_self" });
}
