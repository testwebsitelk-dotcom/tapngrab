import React, { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, Lock, QrCode, ShieldCheck, Wallet, XCircle } from 'lucide-react';
import { formatLkr } from '../utils/format';

interface UatGatewayPortalProps {
  orderNumber: string;
  onNavigate: (path: string) => void;
}

interface TrackSummary {
  orderNumber: string;
  customerFirstName: string;
  totalAmount: number;
  paymentStatus: string;
  payplusEnv?: string;
}

export const UatGatewayPortal: React.FC<UatGatewayPortalProps> = ({
  orderNumber,
  onNavigate,
}) => {
  const [order, setOrder] = useState<TrackSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [method, setMethod] = useState<'CARD' | 'LANKAQR' | 'WALLET'>('CARD');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderNumber) {
      setLoading(false);
      return;
    }
    fetch(`/api/orders/track/${encodeURIComponent(orderNumber)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.orderNumber) setOrder(d);
      })
      .catch(() => setError('Unable to load CardCan / PayPlus UAT session.'))
      .finally(() => setLoading(false));
  }, [orderNumber]);

  const handleOutcome = async (outcome: 'SUCCESS' | 'FAILED' | 'CANCELLED') => {
    setProcessing(true);
    setError('');
    try {
      const res = await fetch('/api/payments/payplus/uat-complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber, outcome }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to update UAT session.');
      onNavigate(`/order-confirmation?orderId=${encodeURIComponent(orderNumber)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'UAT action failed.');
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <main className="max-w-lg mx-auto px-4 py-16 text-center text-sm text-slate-600">
        Loading CardCan · PayPlus UAT Payment Session...
      </main>
    );
  }

  if (!order) {
    return (
      <main className="max-w-lg mx-auto px-4 py-16 text-center">
        <p className="text-base font-semibold text-slate-900">Payment session not found</p>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="mt-4 px-5 py-2.5 rounded-lg bg-[#d9142b] text-white text-sm font-semibold cursor-pointer"
        >
          Return to tapngrab.lk
        </button>
      </main>
    );
  }

  return (
    <main className="max-w-xl mx-auto px-4 py-8 sm:py-12">
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        {/* CardCan by Hutch / PayPlus IPG Header */}
        <div className="bg-slate-900 text-white px-6 py-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-orange-400 font-semibold">
              CardCan by HUTCH · PayPlus IPG v1.5
            </p>
            <h1 className="font-display text-xl font-bold mt-0.5">
              Secure Checkout
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-400">
            <Lock className="w-3.5 h-3.5" />
            PCI-DSS · DirectPay
          </span>
        </div>

        <div className="p-6 space-y-5">
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <strong>CardCan UAT Sandbox Checkout:</strong> Live merchant credentials are not yet
            entered in <code>/admin</code> settings. Choose an outcome below to test the real{' '}
            <code>notifyUrl</code> verification flow.
          </div>

          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div>
              <p className="text-xs text-slate-500">Merchant · TapNGrab (tapngrab.lk)</p>
              <p className="text-sm font-mono font-semibold text-slate-900 mt-0.5">
                Order #{order.orderNumber}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Order Total</p>
              <p className="text-xl font-extrabold text-[#ea580c] tabular-nums">
                {formatLkr(order.totalAmount)}
              </p>
            </div>
          </div>

          {/* CardCan Payment Options (PDF Page 14) */}
          <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setMethod('CARD')}
              className={`py-2 px-2.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                method === 'CARD' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Card</span>
            </button>
            <button
              type="button"
              onClick={() => setMethod('LANKAQR')}
              className={`py-2 px-2.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                method === 'LANKAQR' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>LankaQR</span>
            </button>
            <button
              type="button"
              onClick={() => setMethod('WALLET')}
              className={`py-2 px-2.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                method === 'WALLET' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>JustPay / FriMi</span>
            </button>
          </div>

          {method === 'CARD' && (
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-700 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-[#ea580c]" />
                  VISA / Mastercard / AMEX (UAT Test Card)
                </span>
                <span className="font-mono text-slate-500">4111 •••• •••• 1111</span>
              </div>
              <p className="text-slate-500">
                Cardholder: <span className="font-medium text-slate-800">{order.customerFirstName}</span> ·
                Currency: <span className="font-mono">LKR</span>
              </p>
            </div>
          )}

          {method === 'LANKAQR' && (
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col items-center text-center text-xs text-slate-600 gap-2">
              <QrCode className="w-16 h-16 text-slate-800" strokeWidth={1.35} />
              <span>
                Scan LankaQR in your mobile banking app for Order{' '}
                <strong className="font-mono text-slate-900">{order.orderNumber}</strong>
              </span>
            </div>
          )}

          {method === 'WALLET' && (
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-center text-xs text-slate-600">
              JustPay &amp; FriMi Digital Wallet UAT Sandbox ready for{' '}
              <strong className="font-mono text-slate-900">{formatLkr(order.totalAmount)}</strong>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              disabled={processing}
              onClick={() => handleOutcome('SUCCESS')}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Authorize &amp; Pay {formatLkr(order.totalAmount)}</span>
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={processing}
                onClick={() => handleOutcome('FAILED')}
                className="py-2.5 px-3 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                <span>Simulate Decline</span>
              </button>
              <button
                type="button"
                disabled={processing}
                onClick={() => handleOutcome('CANCELLED')}
                className="py-2.5 px-3 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs cursor-pointer"
              >
                Cancel Payment
              </button>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 text-center flex items-center justify-center gap-1.5 pt-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            CardCan by HUTCH · Powered by DirectPay &amp; PayPlus IPG
          </p>
        </div>
      </div>
    </main>
  );
};
