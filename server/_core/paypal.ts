import { ENV } from "./env";

/**
 * PayPal Orders API v2 helpers (server-side only).
 * Uses the REST redirect flow (no client-side JS SDK needed).
 *
 * Required env vars:
 *   PAYPAL_CLIENT_ID      – from developer.paypal.com app
 *   PAYPAL_CLIENT_SECRET  – from developer.paypal.com app
 *   PAYPAL_MODE           – "sandbox" | "live"  (default: "sandbox")
 */

const getBaseUrl = () =>
  ENV.paypalMode === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";

function base64Encode(value: string) {
  if (typeof btoa === "function") return btoa(value);
  return Buffer.from(value).toString("base64");
}

async function getAccessToken(): Promise<string> {
  const clientId = ENV.paypalClientId;
  const clientSecret = ENV.paypalClientSecret;

  if (!clientId || !clientSecret) {
    throw new Error("PayPal credentials not configured. Set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET.");
  }

  const credentials = base64Encode(`${clientId}:${clientSecret}`);

  const res = await fetch(`${getBaseUrl()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  const data = await res.json() as any;
  if (!res.ok) {
    throw new Error(`PayPal auth failed: ${data.error_description ?? JSON.stringify(data)}`);
  }
  return data.access_token as string;
}

export interface CreateOrderResult {
  paypalOrderId: string;
  approvalUrl: string;
}

/**
 * Create a PayPal order and return the approval URL the user must visit.
 */
export async function createPayPalOrder(
  amount: string,
  currency: string,
  returnUrl: string,
  cancelUrl: string,
): Promise<CreateOrderResult> {
  const token = await getAccessToken();

  const res = await fetch(`${getBaseUrl()}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: {
            currency_code: currency,
            value: amount,
          },
        },
      ],
      application_context: {
        brand_name: "HomeUp",
        return_url: returnUrl,
        cancel_url: cancelUrl,
        user_action: "PAY_NOW",
        shipping_preference: "NO_SHIPPING",
      },
    }),
  });

  const data = await res.json() as any;
  if (!res.ok) {
    throw new Error(`PayPal order creation failed: ${JSON.stringify(data)}`);
  }

  const approvalUrl = (data.links as Array<{ rel: string; href: string }>)?.find(
    (l) => l.rel === "approve",
  )?.href;

  if (!approvalUrl) {
    throw new Error("PayPal did not return an approval URL");
  }

  return { paypalOrderId: data.id as string, approvalUrl };
}

/**
 * Capture a previously-approved PayPal order.
 */
export async function capturePayPalOrder(paypalOrderId: string): Promise<any> {
  const token = await getAccessToken();

  const res = await fetch(`${getBaseUrl()}/v2/checkout/orders/${paypalOrderId}/capture`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const data = await res.json() as any;
  if (!res.ok) {
    throw new Error(`PayPal capture failed: ${JSON.stringify(data)}`);
  }
  return data;
}
