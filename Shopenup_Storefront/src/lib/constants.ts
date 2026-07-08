/**
 * Payment provider identification constants
 */

export const isManual = (providerId?: string) => providerId === "manual" || providerId?.startsWith("pp_system_default");
export const isPaypal = (providerId?: string) => providerId === "paypal" || providerId?.startsWith("pp_paypal");
export const isStripe = (providerId?: string) => providerId === "stripe" || providerId?.startsWith("pp_stripe");
export const isRazorpay = (providerId?: string) => providerId === "razorpay" || providerId?.startsWith("pp_razorpay");


