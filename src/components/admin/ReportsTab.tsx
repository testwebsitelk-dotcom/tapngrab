import React from 'react';
import { Clock, CreditCard, Download, RefreshCw, Truck, Wallet } from 'lucide-react';
import type { AdminReportSummary, PayPlusTransactionLog } from '../../types';
import { formatDateTime, formatLkr } from '../../utils/format';

interface ReportsTabProps {
  report: AdminReportSummary | null;
  payplusLogs: PayPlusTransactionLog[];
  loading: boolean;
  onRefresh: () => void;
  onExportCsv: () => void;
}

export const ReportsTab: React.FC<ReportsTabProps> = ({
  report,
  payplusLogs,
  loading,
  onRefresh,
  onExportCsv,
}) => {
  if (loading && !report) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 rounded-xl bg-slate-100 animate-pulse" />
          ))}
        </div>
        <div className="h-64 rounded-xl bg-slate-100 animate-pulse" />
      </div>
    );
  }

  if (!report) return null;

  const maxDailyRev = Math.max(1, ...report.dailyRevenue.map((d) => d.revenue));

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Sales &amp; PayPlus UAT Financial Reports
          </h2>
          <p className="text-xs text-slate-500">
            Live revenue, PayPlus UAT transaction settlement, and product velocity across tapngrab.lk.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Gross Revenue</p>
            <Wallet className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {formatLkr(report.totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {report.totalOrders} total orders · Avg {formatLkr(report.averageOrderValue)}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">PayPlus Paid Online</p>
            <CreditCard className="w-4 h-4 text-emerald-600" strokeWidth={1.75} />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-emerald-700 tabular-nums">
            {formatLkr(report.paidOnlineRevenue)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {report.paidOrdersCount} settled · {report.payplusSuccessRate}% success rate
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Cash on Delivery Volume</p>
            <Truck className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {formatLkr(report.codPendingRevenue)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {report.codOrdersCount} COD orders
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Orders Awaiting Dispatch</p>
            <Clock className="w-4 h-4 text-[#d9142b]" strokeWidth={1.75} />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-[#d9142b] tabular-nums">
            {report.pendingOrdersCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {report.cancelledOrdersCount} cancelled orders
          </p>
        </div>
      </div>

      {/* 7-Day Revenue Bar Chart & Payment Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-bold text-sm text-slate-900">
                7-Day Revenue Trend
              </h3>
              <p className="text-xs text-slate-500">Total daily order value vs PayPlus settled</p>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-slate-900 inline-block" />
                Total Revenue
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#d9142b] inline-block" />
                PayPlus Paid
              </span>
            </div>
          </div>

          <div className="h-52 flex items-end gap-2 sm:gap-3 pt-4 border-b border-slate-200">
            {report.dailyRevenue.map((day) => {
              const totalPct = Math.round((day.revenue / maxDailyRev) * 100);
              const onlinePct = Math.round((day.onlineRevenue / maxDailyRev) * 100);
              return (
                <div key={day.date} className="flex-1 flex flex-col items-center h-full justify-end group">
                  <div className="text-[10px] font-mono text-slate-500 mb-1 opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                    {day.revenue > 0 ? `${Math.round(day.revenue / 1000)}k` : '0'}
                  </div>
                  <div className="w-full max-w-[38px] flex items-end justify-center gap-1 h-40">
                    <div
                      className="flex-1 bg-slate-900 rounded-t-sm transition-all"
                      style={{ height: `${Math.max(day.revenue > 0 ? 6 : 2, totalPct)}%` }}
                      title={`${day.label}: ${formatLkr(day.revenue)} (${day.orders} orders)`}
                    />
                    <div
                      className="flex-1 bg-[#d9142b] rounded-t-sm transition-all"
                      style={{ height: `${Math.max(day.onlineRevenue > 0 ? 6 : 0, onlinePct)}%` }}
                      title={`PayPlus Paid: ${formatLkr(day.onlineRevenue)}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between gap-2 sm:gap-3 pt-2">
            {report.dailyRevenue.map((day) => (
              <div key={day.date} className="flex-1 text-center text-[11px] text-slate-500 truncate">
                {day.label}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-display font-bold text-sm text-slate-900 mb-4">
            Gateway &amp; Payment Method Split
          </h3>
          <div className="space-y-3">
            {report.gatewayBreakdown.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between py-2.5 border-b border-slate-100 last:border-0 text-sm"
              >
                <div>
                  <p className="font-medium text-slate-900">{row.label}</p>
                  <p className="text-xs text-slate-500 tabular-nums">{row.count} transactions</p>
                </div>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatLkr(row.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Products & Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200">
            <h3 className="font-display font-bold text-sm text-slate-900">
              Top Selling Products
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Product</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Units</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.topProducts.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-slate-500">
                      No product sales recorded yet.
                    </td>
                  </tr>
                ) : (
                  report.topProducts.map((item) => (
                    <tr key={item.productId} className="hover:bg-slate-50">
                      <td className="py-2.5 px-4 font-medium text-slate-900 max-w-xs truncate">
                        {item.title}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                        {item.unitsSold}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-semibold tabular-nums text-slate-900">
                        {formatLkr(item.revenue)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200">
            <h3 className="font-display font-bold text-sm text-slate-900">
              Recent PayPlus UAT Gateway Events
            </h3>
          </div>
          <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
            {payplusLogs.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No PayPlus UAT transactions recorded yet.
              </p>
            ) : (
              payplusLogs.slice(0, 10).map((log) => (
                <div key={log.id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-mono font-semibold text-slate-900 truncate">
                      {log.orderId} · {log.status}
                    </p>
                    <p className="text-slate-500 truncate">
                      {log.environment.toUpperCase()} ({log.mode === 'LIVE_API' ? 'Live API' : 'UAT Sim'}) ·{' '}
                      {formatDateTime(log.updatedAt)}
                    </p>
                  </div>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                    {formatLkr(log.requestSummary.amount)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
