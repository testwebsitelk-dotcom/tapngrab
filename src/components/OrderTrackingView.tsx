import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Package,
  RefreshCw,
  Search,
  Truck,
  XCircle,
} from 'lucide-react';
import type { OrderItem, OrderStatus, PaymentMethod, PaymentStatus } from '../types';
import { formatDateTime, formatLkr } from '../utils/format';

interface TrackedOrder {
  orderNumber: string;
  createdAt: string;
  updatedAt: string;
  customerFirstName: string;
  city: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  payplusReference?: string;
}

interface OrderTrackingViewProps {
  initialOrderId?: string;
  isConfirmation?: boolean;
  onNavigate: (path: string) => void;
}

const STEPS: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED'];

export const OrderTrackingView: React.FC<OrderTrackingViewProps> = ({
  initialOrderId = '',
  isConfirmation = false,
  onNavigate,
}) => {
  const [queryId, setQueryId] = useState(initialOrderId);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(Boolean(initialOrderId));
  const [checkingPayPlus, setCheckingPayPlus] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  const fetchOrder = async (orderNo: string) => {
    const clean = orderNo.trim();
    if (!clean) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(clean)}`);
      const data = (await res.json()) as TrackedOrder & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Order not found.');
      setOrder(data);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : 'Unable to locate order.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderId) {
      setQueryId(initialOrderId);
      fetchOrder(initialOrderId);
    }
  }, [initialOrderId]);

  const handleCheckPayPlus = async () => {
    if (!order) return;
    setCheckingPayPlus(true);
    setStatusMessage('');
    try {
      const res = await fetch(`/api/payments/payplus/status/${encodeURIComponent(order.orderNumber)}`);
      const data = (await res.json()) as {
        paymentStatus?: PaymentStatus;
        orderStatus?: OrderStatus;
        message?: string;
      };
      if (data.paymentStatus) {
        setOrder((prev) =>
          prev
            ? {
                ...prev,
                paymentStatus: data.paymentStatus!,
                orderStatus: data.orderStatus || prev.orderStatus,
              }
            : prev
        );
      }
      if (data.message) setStatusMessage(data.message);
    } catch {
      setStatusMessage('Unable to refresh PayPlus status right now.');
    } finally {
      setCheckingPayPlus(false);
    }
  };

  const currentStepIdx = order ? STEPS.indexOf(order.orderStatus) : -1;

  return (
    <main className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {isConfirmation ? 'Order Summary & Receipt' : 'Track Your Order'}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Enter your TapNGrab Order ID (e.g. TNG-261201) to view live delivery and PayPlus status.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="text-sm font-semibold text-[#d9142b] hover:underline self-start sm:self-center cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchOrder(queryId);
          }}
          className="mt-5 flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="Enter Order ID (e.g., TNG-261201)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#d9142b]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {loading ? 'Searching...' : 'Track Order'}
          </button>
        </form>

        {error && (
          <div className="mt-5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
            {error}
          </div>
        )}

        {order && (
          <div className="mt-8 space-y-6">
            {/* Order Status Banner */}
            <div className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                {order.paymentStatus === 'FAILED' || order.paymentStatus === 'CANCELLED' ? (
                  <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                ) : order.paymentStatus === 'PAID' || order.paymentMethod === 'COD' ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Clock className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-display font-bold text-slate-900">
                    Order #{order.orderNumber} — {order.orderStatus}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Placed {formatDateTime(order.createdAt)} · Delivering to {order.customerFirstName} ({order.city})
                  </p>
                  {order.payplusReference && (
                    <p className="text-xs font-mono text-slate-500 mt-1">
                      CardCan Ref: {order.payplusReference}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:items-end gap-1.5">
                <span className="text-xs font-semibold text-slate-700">
                  Payment: {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'CardCan (PayPlus IPG)'} ·{' '}
                  <span
                    className={
                      order.paymentStatus === 'PAID'
                        ? 'text-emerald-700'
                        : order.paymentStatus === 'FAILED' || order.paymentStatus === 'CANCELLED'
                          ? 'text-rose-700'
                          : 'text-amber-700'
                    }
                  >
                    {order.paymentStatus}
                  </span>
                </span>
                {order.paymentMethod === 'PAYPLUS_UAT' && (
                  <button
                    type="button"
                    disabled={checkingPayPlus}
                    onClick={handleCheckPayPlus}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#d9142b] hover:underline cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${checkingPayPlus ? 'animate-spin' : ''}`} />
                    <span>Verify PayPlus Payment Status</span>
                  </button>
                )}
              </div>
            </div>

            {statusMessage && (
              <p className="text-xs text-slate-600 bg-slate-100 px-3.5 py-2 rounded-lg">
                {statusMessage}
              </p>
            )}

            {/* Progress Stepper */}
            {order.orderStatus !== 'CANCELLED' && (
              <div className="grid grid-cols-5 gap-2 pt-2">
                {STEPS.map((step, idx) => {
                  const active = idx <= currentStepIdx;
                  return (
                    <div key={step} className="text-center">
                      <div
                        className={`h-2 rounded-full mb-2 ${
                          active ? 'bg-[#d9142b]' : 'bg-slate-200'
                        }`}
                      />
                      <span
                        className={`text-[11px] font-medium block truncate ${
                          active ? 'text-slate-900 font-semibold' : 'text-slate-400'
                        }`}
                      >
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Itemized Receipt */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2 text-xs font-semibold text-slate-700">
                <Package className="w-4 h-4 text-slate-500" />
                <span>Order Items</span>
              </div>
              <div className="divide-y divide-slate-100">
                {order.items.map((item) => (
                  <div
                    key={`${item.productId}-${item.variant || 'def'}`}
                    className="px-4 py-3 flex items-center justify-between gap-4 text-sm"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-500">
                        Qty {item.quantity} × {formatLkr(item.unitPrice)}
                        {item.variant ? ` · ${item.variant}` : ''}
                      </p>
                    </div>
                    <span className="font-semibold text-slate-900 tabular-nums shrink-0">
                      {formatLkr(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 space-y-1 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatLkr(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5" />
                    Delivery
                  </span>
                  <span className="tabular-nums">
                    {order.deliveryFee === 0 ? 'Free' : formatLkr(order.deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 pt-1.5 border-t border-slate-200">
                  <span>Total</span>
                  <span className="tabular-nums text-[#d9142b]">
                    {formatLkr(order.totalAmount)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
