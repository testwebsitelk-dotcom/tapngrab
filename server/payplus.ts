import crypto from 'crypto';
import type { Order, PaymentStatus, PayPlusTransactionLog } from '../src/types.ts';
import type { ServerSettings } from './store.ts';

const PAYPLUS_ENDPOINTS = {
  sandbox: {
    create: 'https://gateway-sandbox-api-uat.payplus.lk/api/payment-session/create',
    status: 'https://gateway-sandbox-api-uat.payplus.lk/api/payment-session/status',
  },
  live: {
    create: 'https://gateway-live-api-uat.payplus.lk/api/payment-session/create',
    status: 'https://gateway-live-api-uat.payplus.lk/api/payment-session/status',
  },
} as const;

export interface ResolvedPayPlusConfig {
  env: 'sandbox' | 'live';
  merchantId: string;
  applicationKey: string;
  secretKey: string;
  domain: string;
  isConfigured: boolean;
  envManaged: boolean;
}

export function resolvePayPlusConfig(settings: ServerSettings): ResolvedPayPlusConfig {
  const envMerchant = (process.env.PAYPLUS_MERCHANT_ID || '').trim();
  const envAppKey = (process.env.PAYPLUS_APPLICATION_KEY || '').trim();
  const envSecret = (process.env.PAYPLUS_SECRET_KEY || '').trim();
  const envDomain = (process.env.PAYPLUS_DOMAIN || '').trim();
  const envMode = process.env.PAYPLUS_ENV === 'live' ? 'live' : process.env.PAYPLUS_ENV === 'sandbox' ? 'sandbox' : settings.payplusEnv;

  const merchantId = envMerchant || settings.payplusMerchantId || '';
  const applicationKey = envAppKey || settings.payplusApplicationKey || '';
  const secretKey = envSecret || settings.payplusSecretKey || '';
  const domain = envDomain || settings.payplusDomain || settings.domain || 'tapngrab.lk';
  const envManaged = Boolean(envMerchant && envAppKey && envSecret);

  return {
    env: envMode,
    merchantId,
    applicationKey,
    secretKey,
    domain,
    isConfigured: Boolean(merchantId && applicationKey && secretKey),
    envManaged,
  };
}

export function encodeAndSignPayPlusPayload(payload: Record<string, unknown>, secretKey: string): {
  dataString: string;
  signature: string;
} {
  const dataString = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64');
  const signature = crypto.createHmac('sha256', secretKey).update(dataString).digest('hex');
  return { dataString, signature };
}

export function decodePayPlusBase64Payload(raw: unknown): Record<string, unknown> {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const obj = raw as Record<string, unknown>;
    const candidate = obj.data ?? obj.response ?? obj.payload;
    if (typeof candidate === 'string') {
      return decodePayPlusBase64Payload(candidate);
    }
    return obj;
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim().replace(/^"|"$/g, '');
    try {
      const asJson = JSON.parse(trimmed);
      if (typeof asJson === 'object' && asJson !== null) {
        return asJson as Record<string, unknown>;
      }
      if (typeof asJson === 'string') {
        const decoded = Buffer.from(asJson, 'base64').toString('utf8');
        return JSON.parse(decoded) as Record<string, unknown>;
      }
    } catch {
      try {
        const decoded = Buffer.from(trimmed, 'base64').toString('utf8');
        return JSON.parse(decoded) as Record<string, unknown>;
      } catch {
        return { raw: trimmed };
      }
    }
  }
  return {};
}

export function normalizePayPlusStatus(rawStatus: unknown): PaymentStatus {
  const val = String(rawStatus ?? '').trim().toUpperCase();
  if (['SUCCESS', 'PAID', 'COMPLETED', 'APPROVED', 'CAPTURED', 'SETTLED'].includes(val)) {
    return 'PAID';
  }
  if (['CANCELLED', 'CANCELED', 'VOID'].includes(val)) {
    return 'CANCELLED';
  }
  if (['FAILED', 'DECLINED', 'ERROR', 'REJECTED', 'EXPIRED'].includes(val)) {
    return 'FAILED';
  }
  return 'PENDING';
}

function extractPaymentUrlFromResponse(data: Record<string, unknown>): string | undefined {
  const nested = (data.data && typeof data.data === 'object' ? data.data : data) as Record<string, unknown>;
  const candidates = [
    nested.paymentUrl,
    nested.paymentLink,
    nested.redirectUrl,
    nested.sessionUrl,
    nested.checkoutUrl,
    nested.url,
    data.paymentUrl,
    data.paymentLink,
    data.url,
  ];
  for (const c of candidates) {
    if (typeof c === 'string' && /^https?:\/\//i.test(c)) {
      return c;
    }
  }
  return undefined;
}

export async function createPayPlusPaymentSession(params: {
  order: Order;
  settings: ServerSettings;
  originUrl: string;
  platformType?: 'WEB' | 'MOBILE';
}): Promise<{
  mode: 'LIVE_API' | 'UAT_SIMULATOR';
  paymentUrl: string;
  gatewayReference?: string;
  log: PayPlusTransactionLog;
  apiMessage?: string;
}> {
  const { order, settings, originUrl, platformType = 'WEB' } = params;
  const config = resolvePayPlusConfig(settings);
  const endpoint = PAYPLUS_ENDPOINTS[config.env].create;
  const cleanOrigin = originUrl.replace(/\/+$/, '');
  const notifyUrl = `${cleanOrigin}/api/payments/payplus/notify`.slice(0, 255);
  const redirectUrl = `${cleanOrigin}/order-confirmation?orderId=${encodeURIComponent(order.orderNumber)}`.slice(0, 255);

  const phoneDigits = order.customer.phoneNumber.replace(/\D/g, '').replace(/^0/, '');

  // Exact PayPlus UAT v1.5 Payload Specification
  const payload = {
    merchantId: config.merchantId || 'TAPNGRAB_UAT',
    applicationKey: config.applicationKey || 'UAT_APP_KEY',
    domain: config.domain,
    platformType,
    amount: Number(order.totalAmount.toFixed(2)),
    paymentType: 'ONE_TIME',
    type: 'PAYMENT_LINK',
    orderId: order.orderNumber.slice(0, 100),
    currency: 'LKR',
    isNicEditable: 'true',
    pluginVersion: '1.0.0',
    notifyUrl,
    redirectUrl,
    source: 'NODE_JS',
    description: `TapNGrab Order ${order.orderNumber} (${order.items.length} items)`.slice(0, 255),
    doInitialPayment: false,
    customerInfo: {
      firstname: order.customer.firstname.slice(0, 100),
      lastname: order.customer.lastname.slice(0, 100),
      email: order.customer.email.slice(0, 100),
      phoneNumber: phoneDigits.slice(0, 50),
      dialCode: (order.customer.dialCode || '+94').slice(0, 10),
      nic: (order.customer.nic || '').slice(0, 20),
    },
  };

  const now = new Date().toISOString();

  if (config.isConfigured) {
    try {
      const { dataString, signature } = encodeAndSignPayPlusPayload(payload, config.secretKey);
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `hmac ${signature}`,
        },
        body: JSON.stringify(dataString),
        signal: AbortSignal.timeout(12000),
      });

      const responseText = await response.text();
      let parsed: Record<string, unknown> = {};
      try {
        parsed = JSON.parse(responseText) as Record<string, unknown>;
      } catch {
        parsed = { raw: responseText };
      }

      const gatewayPaymentUrl = extractPaymentUrlFromResponse(parsed);
      const nested = (parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed) as Record<string, unknown>;
      const gatewayReference =
        typeof nested.referenceNo === 'string'
          ? nested.referenceNo
          : typeof nested.sessionId === 'string'
            ? nested.sessionId
            : typeof nested.transactionId === 'string'
              ? nested.transactionId
              : undefined;

      if (response.ok && gatewayPaymentUrl) {
        const log: PayPlusTransactionLog = {
          id: `pp-${crypto.randomUUID().slice(0, 8)}`,
          orderId: order.orderNumber,
          environment: config.env,
          mode: 'LIVE_API',
          endpoint,
          status: 'PENDING',
          gatewayReference,
          paymentUrl: gatewayPaymentUrl,
          requestSummary: {
            merchantId: payload.merchantId,
            domain: payload.domain,
            amount: payload.amount,
            currency: payload.currency,
            platformType: payload.platformType,
            source: payload.source,
          },
          createdAt: now,
          updatedAt: now,
        };
        return {
          mode: 'LIVE_API',
          paymentUrl: gatewayPaymentUrl,
          gatewayReference,
          log,
        };
      }

      // If PayPlus sandbox returned an error (e.g. unapproved test key / unreachable), log message and fallback gracefully
      const apiErrMsg =
        typeof parsed.message === 'string'
          ? parsed.message
          : `PayPlus API responded with HTTP ${response.status}`;

      const simUrl = `/uat-gateway?orderId=${encodeURIComponent(order.orderNumber)}`;
      const log: PayPlusTransactionLog = {
        id: `pp-${crypto.randomUUID().slice(0, 8)}`,
        orderId: order.orderNumber,
        environment: config.env,
        mode: 'UAT_SIMULATOR',
        endpoint,
        status: 'PENDING',
        paymentUrl: simUrl,
        requestSummary: {
          merchantId: payload.merchantId,
          domain: payload.domain,
          amount: payload.amount,
          currency: payload.currency,
          platformType: payload.platformType,
          source: payload.source,
        },
        rawCallback: { gatewayNotice: apiErrMsg },
        createdAt: now,
        updatedAt: now,
      };

      return {
        mode: 'UAT_SIMULATOR',
        paymentUrl: simUrl,
        log,
        apiMessage: apiErrMsg,
      };
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Unable to reach PayPlus UAT endpoint';
      const simUrl = `/uat-gateway?orderId=${encodeURIComponent(order.orderNumber)}`;
      const log: PayPlusTransactionLog = {
        id: `pp-${crypto.randomUUID().slice(0, 8)}`,
        orderId: order.orderNumber,
        environment: config.env,
        mode: 'UAT_SIMULATOR',
        endpoint,
        status: 'PENDING',
        paymentUrl: simUrl,
        requestSummary: {
          merchantId: payload.merchantId,
          domain: payload.domain,
          amount: payload.amount,
          currency: payload.currency,
          platformType: payload.platformType,
          source: payload.source,
        },
        rawCallback: { gatewayNotice: errMsg },
        createdAt: now,
        updatedAt: now,
      };

      return {
        mode: 'UAT_SIMULATOR',
        paymentUrl: simUrl,
        log,
        apiMessage: errMsg,
      };
    }
  }

  // Credentials not yet set -> use built-in PayPlus UAT Sandbox Simulator Flow
  const simUrl = `/uat-gateway?orderId=${encodeURIComponent(order.orderNumber)}`;
  const log: PayPlusTransactionLog = {
    id: `pp-${crypto.randomUUID().slice(0, 8)}`,
    orderId: order.orderNumber,
    environment: config.env,
    mode: 'UAT_SIMULATOR',
    endpoint,
    status: 'PENDING',
    paymentUrl: simUrl,
    requestSummary: {
      merchantId: payload.merchantId,
      domain: payload.domain,
      amount: payload.amount,
      currency: payload.currency,
      platformType: payload.platformType,
      source: payload.source,
    },
    createdAt: now,
    updatedAt: now,
  };

  return {
    mode: 'UAT_SIMULATOR',
    paymentUrl: simUrl,
    log,
    apiMessage: 'PayPlus UAT Sandbox Simulator active (add merchant credentials in /admin settings for live PayPlus redirect).',
  };
}

export async function queryPayPlusPaymentStatus(params: {
  orderNumber: string;
  settings: ServerSettings;
}): Promise<{
  checkedLive: boolean;
  status?: PaymentStatus;
  raw?: Record<string, unknown>;
  message: string;
}> {
  const { orderNumber, settings } = params;
  const config = resolvePayPlusConfig(settings);
  const endpoint = PAYPLUS_ENDPOINTS[config.env].status;

  if (!config.isConfigured) {
    return {
      checkedLive: false,
      message: 'PayPlus credentials not configured yet; showing locally synchronized UAT status.',
    };
  }

  const statusPayload = {
    merchantId: config.merchantId,
    orderId: orderNumber.slice(0, 100),
  };

  try {
    const { dataString, signature } = encodeAndSignPayPlusPayload(statusPayload, config.secretKey);
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain',
        Authorization: `hmac ${signature}`,
      },
      body: dataString,
      signal: AbortSignal.timeout(10000),
    });

    const text = await response.text();
    let parsed: Record<string, unknown> = {};
    try {
      parsed = JSON.parse(text) as Record<string, unknown>;
    } catch {
      parsed = decodePayPlusBase64Payload(text);
    }

    const nested = (parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed) as Record<string, unknown>;
    const rawState = nested.status ?? nested.paymentStatus ?? parsed.status;
    if (response.ok && rawState) {
      return {
        checkedLive: true,
        status: normalizePayPlusStatus(rawState),
        raw: parsed,
        message: 'Live PayPlus status inquiry completed.',
      };
    }

    return {
      checkedLive: false,
      raw: parsed,
      message: typeof parsed.message === 'string' ? parsed.message : `PayPlus returned HTTP ${response.status}`,
    };
  } catch (err) {
    return {
      checkedLive: false,
      message: err instanceof Error ? err.message : 'Status inquiry request failed.',
    };
  }
}
