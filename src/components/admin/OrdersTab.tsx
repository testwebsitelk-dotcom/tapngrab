import React, { useState } from 'react';
import { Eye, RefreshCw, Search, X } from 'lucide-react';
import type { Order, OrderStatus, PayPlusTransactionLog } from '../../types';
import { formatDateTime, formatLkr } from '../../utils/format';

interface OrdersTabProps {
  orders: Order[];
  payplusLogs: PayPlusTransactionLog[];
  onUpdateStatus: (orderId: string, orderStatus: OrderStatus) => Promise<void>;
  onCheckPayPlus: (orderNumber: string) => Promise<void>;
}

const ORDER_STATUSES: OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'PACKED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];

export const OrdersTab: React.FC<OrdersTabProps> = ({
  orders,
  payplusLogs,
  onUpdateStatus,
  onCheckPayPlus,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [checkingId, setCheckingId] = useState<string | null>(null);

  const filtered = orders.filter((o) => {
    if (statusFilter !== 'ALL' && o.orderStatus !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        `${o.customer.firstname} ${o.customer.lastname}`.toLowerCase().includes(q) ||
        o.customer.phoneNumber.includes(q) ||
        o.customer.city.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const selectedLog = selectedOrder
    ? payplusLogs.find((l) => l.orderId === selectedOrder.orderNumber)
    : undefined;

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, customer, phone, or city..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:border-slate-900"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg">
          {['ALL', ...ORDER_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-semibold">Order ID</th>
                <th className="py-3 px-4 font-semibold">Customer</th>
                <th className="py-3 px-4 font-semibold">Payment</th>
                <th className="py-3 px-4 font-semibold text-right">Amount</th>
                <th className="py-3 px-4 font-semibold">Fulfillment</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No matching orders found.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                      {order.orderNumber}
                      <span className="block text-[11px] font-sans font-normal text-slate-400">
                        {formatDateTime(order.createdAt)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900">
                        {order.customer.firstname} {order.customer.lastname}
                      </p>
                      <p className="text-slate-500 tabular-nums">
                        {order.customer.city} · {order.customer.dialCode}
                        {order.customer.phoneNumber}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-medium text-slate-900 block">
                        {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'PayPlus UAT'}
                      </span>
                      <span
                        className={`text-[11px] font-semibold ${
                          order.paymentStatus === 'PAID'
                            ? 'text-emerald-700'
                            : order.paymentStatus === 'FAILED' ||
                                order.paymentStatus === 'CANCELLED'
                              ? 'text-rose-700'
                              : 'text-amber-700'
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatLkr(order.totalAmount)}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={order.orderStatus}
                        onChange={(e) =>
                          onUpdateStatus(order.id, e.target.value as OrderStatus)
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:border-slate-900 cursor-pointer"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                      {order.paymentMethod === 'PAYPLUS_UAT' && (
                        <button
                          type="button"
                          disabled={checkingId === order.orderNumber}
                          onClick={async () => {
                            setCheckingId(order.orderNumber);
                            await onCheckPayPlus(order.orderNumber);
                            setCheckingId(null);
                          }}
                          title="Verify with PayPlus Status API"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 font-medium cursor-pointer"
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 ${
                              checkingId === order.orderNumber ? 'animate-spin' : ''
                            }`}
                          />
                          <span>Verify</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 font-medium cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order & PayPlus Payload Inspector Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setSelectedOrder(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-slate-900">
                Order #{selectedOrder.orderNumber}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <p className="font-semibold text-slate-700">Customer &amp; Delivery</p>
                  <p className="mt-1 text-slate-900 font-medium">
                    {selectedOrder.customer.firstname} {selectedOrder.customer.lastname}
                  </p>
                  <p className="text-slate-600">{selectedOrder.customer.email}</p>
                  <p className="text-slate-600 tabular-nums">
                    {selectedOrder.customer.dialCode}
                    {selectedOrder.customer.phoneNumber} · NIC: {selectedOrder.customer.nic || 'N/A'}
                  </p>
                  <p className="text-slate-600 mt-1">
                    {selectedOrder.customer.address}, {selectedOrder.customer.city}{' '}
                    {selectedOrder.customer.postalCode}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-700">Payment Summary</p>
                  <p className="mt-1 text-slate-900">
                    Method: <span className="font-semibold">{selectedOrder.paymentMethod}</span>
                  </p>
                  <p className="text-slate-900">
                    Payment Status: <span className="font-semibold">{selectedOrder.paymentStatus}</span>
                  </p>
                  <p className="text-slate-900">
                    Reference:{' '}
                    <span className="font-mono">
                      {selectedOrder.payplusReference || selectedLog?.gatewayReference || '—'}
                    </span>
                  </p>
                  <p className="text-slate-900 font-bold mt-2 tabular-nums">
                    Total: {formatLkr(selectedOrder.totalAmount)}
                  </p>
                </div>
              </div>

              <div>
                <p className="font-semibold text-slate-700 mb-2">Items Ordered</p>
                <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                  {selectedOrder.items.map((item) => (
                    <div
                      key={`${item.productId}-${item.variant || 'd'}`}
                      className="px-3.5 py-2.5 flex justify-between"
                    >
                      <span>
                        {item.title} × {item.quantity}
                      </span>
                      <span className="font-mono font-semibold tabular-nums">
                        {formatLkr(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {selectedLog && (
                <div>
                  <p className="font-semibold text-slate-700 mb-1.5">
                    PayPlus UAT Session &amp; Callback Log
                  </p>
                  <pre className="p-3 rounded-xl bg-slate-900 text-slate-200 font-mono text-[11px] overflow-x-auto">
                    {JSON.stringify(selectedLog, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
