import type { AdminReportSummary, Order, PayPlusTransactionLog } from '../src/types.ts';
import type { DatabaseSchema } from './store.ts';

export function buildAdminReport(db: DatabaseSchema): AdminReportSummary {
  const { orders, payplusLogs, products } = db;
  const activeOrders = orders.filter((o) => o.orderStatus !== 'CANCELLED');

  const totalRevenue = activeOrders.reduce((acc, o) => acc + o.totalAmount, 0);
  const paidOnlineRevenue = activeOrders
    .filter((o) => o.paymentMethod === 'PAYPLUS_UAT' && o.paymentStatus === 'PAID')
    .reduce((acc, o) => acc + o.totalAmount, 0);
  const codPendingRevenue = activeOrders
    .filter((o) => o.paymentMethod === 'COD')
    .reduce((acc, o) => acc + o.totalAmount, 0);

  const paidOrdersCount = orders.filter((o) => o.paymentStatus === 'PAID').length;
  const codOrdersCount = orders.filter((o) => o.paymentMethod === 'COD').length;
  const pendingOrdersCount = orders.filter(
    (o) => o.orderStatus === 'PENDING' || o.orderStatus === 'CONFIRMED'
  ).length;
  const cancelledOrdersCount = orders.filter((o) => o.orderStatus === 'CANCELLED').length;

  const averageOrderValue = activeOrders.length > 0 ? Math.round(totalRevenue / activeOrders.length) : 0;

  const totalPayPlusAttempts = payplusLogs.length;
  const successfulPayPlus = payplusLogs.filter((l) => l.status === 'PAID').length;
  const payplusSuccessRate =
    totalPayPlusAttempts > 0 ? Math.round((successfulPayPlus / totalPayPlusAttempts) * 100) : 0;

  // Build 7-day rolling revenue chart
  const dailyMap = new Map<
    string,
    { date: string; label: string; revenue: number; orders: number; onlineRevenue: number }
  >();
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    dailyMap.set(key, { date: key, label, revenue: 0, orders: 0, onlineRevenue: 0 });
  }

  for (const order of activeOrders) {
    const dayKey = order.createdAt.slice(0, 10);
    const entry = dailyMap.get(dayKey);
    if (entry) {
      entry.revenue += order.totalAmount;
      entry.orders += 1;
      if (order.paymentMethod === 'PAYPLUS_UAT' && order.paymentStatus === 'PAID') {
        entry.onlineRevenue += order.totalAmount;
      }
    }
  }

  // Top products
  const prodMap = new Map<string, { productId: string; title: string; unitsSold: number; revenue: number }>();
  const productCategoryLookup = new Map<string, string>();
  for (const p of products) {
    productCategoryLookup.set(p.id, p.categoryName);
  }

  const catMap = new Map<string, { categoryName: string; revenue: number; orders: number }>();

  for (const order of activeOrders) {
    const orderCategories = new Set<string>();
    for (const item of order.items) {
      const existing = prodMap.get(item.productId) || {
        productId: item.productId,
        title: item.title,
        unitsSold: 0,
        revenue: 0,
      };
      existing.unitsSold += item.quantity;
      existing.revenue += item.lineTotal;
      prodMap.set(item.productId, existing);

      const catName = productCategoryLookup.get(item.productId) || 'General';
      const catEntry = catMap.get(catName) || { categoryName: catName, revenue: 0, orders: 0 };
      catEntry.revenue += item.lineTotal;
      if (!orderCategories.has(catName)) {
        catEntry.orders += 1;
        orderCategories.add(catName);
      }
      catMap.set(catName, catEntry);
    }
  }

  const topProducts = Array.from(prodMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 8);

  const categorySales = Array.from(catMap.values()).sort((a, b) => b.revenue - a.revenue);

  const payplusPaid = activeOrders.filter((o) => o.paymentMethod === 'PAYPLUS_UAT' && o.paymentStatus === 'PAID');
  const payplusPending = activeOrders.filter(
    (o) => o.paymentMethod === 'PAYPLUS_UAT' && o.paymentStatus === 'PENDING'
  );
  const payplusFailed = orders.filter(
    (o) => o.paymentMethod === 'PAYPLUS_UAT' && (o.paymentStatus === 'FAILED' || o.paymentStatus === 'CANCELLED')
  );
  const codOrders = activeOrders.filter((o) => o.paymentMethod === 'COD');

  const gatewayBreakdown = [
    {
      label: 'PayPlus UAT Paid',
      count: payplusPaid.length,
      amount: payplusPaid.reduce((s, o) => s + o.totalAmount, 0),
    },
    {
      label: 'PayPlus UAT Pending',
      count: payplusPending.length,
      amount: payplusPending.reduce((s, o) => s + o.totalAmount, 0),
    },
    {
      label: 'Cash on Delivery (COD)',
      count: codOrders.length,
      amount: codOrders.reduce((s, o) => s + o.totalAmount, 0),
    },
    {
      label: 'PayPlus Failed / Cancelled',
      count: payplusFailed.length,
      amount: payplusFailed.reduce((s, o) => s + o.totalAmount, 0),
    },
  ];

  return {
    totalRevenue,
    paidOnlineRevenue,
    codPendingRevenue,
    totalOrders: orders.length,
    paidOrdersCount,
    codOrdersCount,
    pendingOrdersCount,
    cancelledOrdersCount,
    averageOrderValue,
    payplusSuccessRate,
    dailyRevenue: Array.from(dailyMap.values()),
    topProducts,
    categorySales,
    gatewayBreakdown,
  };
}

function csvEscape(val: string | number | undefined): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateOrdersCsv(orders: Order[], logs: PayPlusTransactionLog[]): string {
  const logByOrder = new Map<string, PayPlusTransactionLog>();
  for (const l of logs) {
    logByOrder.set(l.orderId, l);
  }
  const headers = [
    'Order Number',
    'Created At',
    'Customer Name',
    'Phone',
    'City',
    'Items Count',
    'Subtotal (LKR)',
    'Delivery Fee (LKR)',
    'Total Amount (LKR)',
    'Payment Method',
    'Payment Status',
    'Order Status',
    'PayPlus Reference',
    'PayPlus Environment',
  ];
  const rows = orders.map((o) => {
    const log = logByOrder.get(o.orderNumber);
    return [
      csvEscape(o.orderNumber),
      csvEscape(o.createdAt),
      csvEscape(`${o.customer.firstname} ${o.customer.lastname}`),
      csvEscape(`${o.customer.dialCode}${o.customer.phoneNumber}`),
      csvEscape(o.customer.city),
      csvEscape(o.items.reduce((s, i) => s + i.quantity, 0)),
      csvEscape(o.subtotal),
      csvEscape(o.deliveryFee),
      csvEscape(o.totalAmount),
      csvEscape(o.paymentMethod),
      csvEscape(o.paymentStatus),
      csvEscape(o.orderStatus),
      csvEscape(o.payplusReference || log?.gatewayReference || ''),
      csvEscape(log?.environment || ''),
    ].join(',');
  });
  return [headers.join(','), ...rows].join('\n');
}
