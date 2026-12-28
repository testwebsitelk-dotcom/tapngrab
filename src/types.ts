export type ProductSection = 'trending' | 'deals999' | 'bml' | 'just_for_you';

export interface Product {
  id: string;
  title: string;
  sku: string;
  categoryId: string;
  categoryName: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  stock: number;
  section: ProductSection;
  graphicKey: string;
  imageUrl?: string;
  description: string;
  variants?: string[];
  featured?: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  iconKey: string;
  accentColor: string;
  sortOrder: number;
}

export interface HeroBanner {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaText: string;
  targetCategory: string;
  themeGradient: string;
  accentColor: string;
  graphicKey: string;
}

export interface PromoBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaText: string;
  targetCategory: string;
  bgGradient: string;
  graphicKey: string;
}

export interface OrderItem {
  productId: string;
  title: string;
  sku: string;
  variant?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export type PaymentMethod = 'PAYPLUS_UAT' | 'COD';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED' | 'COD_PENDING';
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PACKED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface CustomerInfo {
  firstname: string;
  lastname: string;
  email: string;
  phoneNumber: string;
  dialCode: string;
  nic: string;
  address: string;
  city: string;
  postalCode: string;
}

export interface PayPlusTransactionLog {
  id: string;
  orderId: string;
  environment: 'sandbox' | 'live';
  mode: 'LIVE_API' | 'UAT_SIMULATOR';
  endpoint: string;
  status: PaymentStatus;
  gatewayReference?: string;
  paymentUrl?: string;
  requestSummary: {
    merchantId: string;
    domain: string;
    amount: number;
    currency: string;
    platformType: string;
    source: string;
  };
  rawCallback?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customer: CustomerInfo;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  payplusReference?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicSiteSettings {
  storeName: string;
  domain: string;
  hotline: string;
  email: string;
  announcementText: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  payplusEnv: 'sandbox' | 'live';
  payplusConfigured: boolean;
}

export interface AdminGatewaySettings {
  payplusEnv: 'sandbox' | 'live';
  merchantId: string;
  applicationKey: string;
  domain: string;
  hasSecretKey: boolean;
  envManaged: boolean;
}

export interface StorefrontPayload {
  settings: PublicSiteSettings;
  categories: Category[];
  products: Product[];
  heroBanners: HeroBanner[];
  promoBanners: PromoBanner[];
}

export interface AdminReportSummary {
  totalRevenue: number;
  paidOnlineRevenue: number;
  codPendingRevenue: number;
  totalOrders: number;
  paidOrdersCount: number;
  codOrdersCount: number;
  pendingOrdersCount: number;
  cancelledOrdersCount: number;
  averageOrderValue: number;
  payplusSuccessRate: number;
  dailyRevenue: Array<{
    date: string;
    label: string;
    revenue: number;
    orders: number;
    onlineRevenue: number;
  }>;
  topProducts: Array<{
    productId: string;
    title: string;
    unitsSold: number;
    revenue: number;
  }>;
  categorySales: Array<{
    categoryName: string;
    revenue: number;
    orders: number;
  }>;
  gatewayBreakdown: Array<{
    label: string;
    count: number;
    amount: number;
  }>;
}
