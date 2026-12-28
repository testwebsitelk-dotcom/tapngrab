import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import type { PaymentMethod, PublicSiteSettings } from '../types';
import { formatLkr } from '../utils/format';
import type { CartEntry } from './CartDrawer';
import { ProductVisual } from './ProductVisual';

interface CheckoutViewProps {
  items: CartEntry[];
  settings: PublicSiteSettings;
  onBackToShop: () => void;
  onClearCart: () => void;
  onNavigate: (path: string) => void;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  items,
  settings,
  onBackToShop,
  onClearCart,
  onNavigate,
}) => {
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [nic, setNic] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PAYPLUS_UAT');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const deliveryFee =
    subtotal === 0 || subtotal >= settings.freeDeliveryThreshold ? 0 : settings.deliveryFee;
  const totalAmount = subtotal + deliveryFee;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (items.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    setSubmitting(true);
    try {
      const isMobileViewport = window.innerWidth < 768;
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.product.id,
            quantity: i.quantity,
            variant: i.variant,
          })),
          customer: {
            firstname,
            lastname,
            email,
            phoneNumber,
            dialCode: '+94',
            nic,
            address,
            city,
            postalCode,
          },
          paymentMethod,
          platformType: isMobileViewport ? 'MOBILE' : 'WEB',
          notes,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        order?: { orderNumber: string };
        paymentMode?: 'COD' | 'LIVE_API' | 'UAT_SIMULATOR';
        paymentUrl?: string;
        redirectUrl?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || 'Unable to place order.');
      }

      onClearCart();

      if (data.paymentMode === 'LIVE_API' && data.paymentUrl) {
        window.location.assign(data.paymentUrl);
        return;
      }

      if (data.paymentMode === 'UAT_SIMULATOR' && data.paymentUrl) {
        onNavigate(data.paymentUrl);
        return;
      }

      const orderNo = data.order?.orderNumber || '';
      onNavigate(`/order-confirmation?orderId=${encodeURIComponent(orderNo)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-slate-600">
          Add products to your cart before proceeding to PayPlus UAT or Cash on Delivery checkout.
        </p>
        <button
          type="button"
          onClick={onBackToShop}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#d9142b] text-white font-semibold text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Storefront</span>
        </button>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-10">
      <button
        type="button"
        onClick={onBackToShop}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-5 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Continue Shopping</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Delivery & Payment Form */}
        <form onSubmit={handlePlaceOrder} className="lg:col-span-7 space-y-6">
          <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
            <h1 className="font-display text-xl font-bold text-slate-900">
              Customer &amp; Delivery Details
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Required for islandwide courier dispatch and PayPlus payment verification.
            </p>

            {error && (
              <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  First Name *
                </label>
                <input
                  type="text"
                  required
                  value={firstname}
                  onChange={(e) => setFirstname(e.target.value)}
                  placeholder="Kasun"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#d9142b]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Last Name *
                </label>
                <input
                  type="text"
                  required
                  value={lastname}
                  onChange={(e) => setLastname(e.target.value)}
                  placeholder="Perera"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#d9142b]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="customer@email.lk"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#d9142b]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mobile Number (+94) *
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 text-xs font-semibold text-slate-600 tabular-nums">
                    +94
                  </span>
                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="77 123 4567"
                    className="flex-1 px-3.5 py-2.5 rounded-r-lg border border-slate-300 text-sm focus:outline-none focus:border-[#d9142b] tabular-nums"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  NIC Number (Recommended for PayPlus Checkout)
                </label>
                <input
                  type="text"
                  value={nic}
                  onChange={(e) => setNic(e.target.value)}
                  placeholder="199512301234 or 951234567V"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#d9142b] tabular-nums"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="No. 42, Galle Road, Dehiwala"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#d9142b]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  City / District *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Colombo"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#d9142b]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Postal Code
                </label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="10350"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#d9142b] tabular-nums"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Delivery Note (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Call before arriving / landmark details"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#d9142b]"
                />
              </div>
            </div>
          </section>

          {/* Payment Method Selection */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Payment Gateway
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Pay online via CardCan Payment Gateway (by HUTCH · Powered by DirectPay &amp; PayPlus) or Cash on Delivery.
            </p>

            <div className="mt-4 space-y-3">
              <label
                className={`flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-colors ${
                  paymentMethod === 'PAYPLUS_UAT'
                    ? 'border-[#d9142b] bg-rose-50/40'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'PAYPLUS_UAT'}
                  onChange={() => setPaymentMethod('PAYPLUS_UAT')}
                  className="mt-1 accent-[#d9142b]"
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-slate-900 inline-flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-[#ea580c]" />
                      CardCan Online Payment (VISA / Mastercard / AMEX / LankaQR / FriMi)
                    </span>
                    <span className="text-[11px] font-mono font-medium text-slate-600">
                      PayPlus IPG · {settings.payplusEnv.toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Solution by HUTCH · Powered by DirectPay &amp; Digi Ceylon. HMAC-SHA256 signed checkout.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-colors ${
                  paymentMethod === 'COD'
                    ? 'border-[#d9142b] bg-rose-50/40'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  className="mt-1 accent-[#d9142b]"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-slate-900 inline-flex items-center gap-2">
                      <Truck className="w-4 h-4 text-slate-700" />
                      Cash on Delivery (COD)
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">
                      Pay at Doorstep
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Pay in LKR cash to our courier partner when your package arrives.
                  </p>
                </div>
              </label>
            </div>
          </section>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-6 rounded-xl bg-[#d9142b] hover:bg-[#b80f23] disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>
              {submitting
                ? 'Creating CardCan Payment Session...'
                : paymentMethod === 'PAYPLUS_UAT'
                  ? `Pay ${formatLkr(totalAmount)} with CardCan`
                  : `Place COD Order (${formatLkr(totalAmount)})`}
            </span>
          </button>
        </form>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)
          </h2>

          <div className="mt-4 space-y-3.5 max-h-80 overflow-y-auto pr-1">
            {items.map((entry) => (
              <div
                key={`${entry.product.id}-${entry.variant || 'def'}`}
                className="flex items-center gap-3 pb-3 border-b border-slate-100"
              >
                <ProductVisual
                  graphicKey={entry.product.graphicKey}
                  imageUrl={entry.product.imageUrl}
                  title={entry.product.title}
                  className="w-14 h-14 rounded-lg border border-slate-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {entry.product.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    Qty {entry.quantity}
                    {entry.variant ? ` · ${entry.variant}` : ''}
                  </p>
                </div>
                <span className="text-sm font-semibold text-slate-900 tabular-nums shrink-0">
                  {formatLkr(entry.product.price * entry.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium text-slate-900">
                {formatLkr(subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Islandwide Delivery</span>
              <span className="tabular-nums font-medium text-slate-900">
                {deliveryFee === 0 ? 'Free' : formatLkr(deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-slate-900 pt-3 border-t border-slate-200">
              <span>Total Payable</span>
              <span className="tabular-nums text-[#d9142b]">{formatLkr(totalAmount)}</span>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>256-bit HMAC signed PayPlus v1.5 transaction session</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>7-day return &amp; replacement guarantee across Sri Lanka</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
};
