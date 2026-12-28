import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  claimInitialAdminPassword,
  extractBearerToken,
  isAdminConfigured,
  issueAdminToken,
  requireAdmin,
  verifyAdminCredentials,
  verifyAdminToken,
} from './server/auth.ts';
import {
  createPayPlusPaymentSession,
  decodePayPlusBase64Payload,
  normalizePayPlusStatus,
  queryPayPlusPaymentStatus,
  resolvePayPlusConfig,
} from './server/payplus.ts';
import { buildAdminReport, generateOrdersCsv } from './server/reports.ts';
import { getDb, updateDb } from './server/store.ts';
import type {
  CustomerInfo,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductSection,
} from './src/types.ts';

const PORT = Number(process.env.PORT || 3000);

function sanitizeImageUrl(url: unknown): string | undefined {
  if (typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,/i.test(trimmed)) return trimmed;
  return undefined;
}

function getOriginFromRequest(req: express.Request): string {
  const configured = (process.env.APP_URL || '').trim();
  if (configured && /^https?:\/\//i.test(configured) && !configured.includes('MY_APP_URL')) {
    return configured.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host || `localhost:${PORT}`;
  return `${proto.split(',')[0].trim()}://${host.split(',')[0].trim()}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Accept JSON, URL-encoded, and text/plain (PayPlus notifyUrl Base64 strings)
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(express.text({ type: ['text/plain', 'application/jose'], limit: '1mb' }));

  // =========================================================================
  // PUBLIC STOREFRONT API
  // =========================================================================

  app.get('/api/storefront', async (_req, res) => {
    try {
      const db = await getDb();
      const payplus = resolvePayPlusConfig(db.settings);
      res.json({
        settings: {
          storeName: db.settings.storeName,
          domain: db.settings.domain,
          hotline: db.settings.hotline,
          email: db.settings.email,
          announcementText: db.settings.announcementText,
          deliveryFee: db.settings.deliveryFee,
          freeDeliveryThreshold: db.settings.freeDeliveryThreshold,
          payplusEnv: payplus.env,
          payplusConfigured: payplus.isConfigured,
        },
        categories: [...db.categories].sort((a, b) => a.sortOrder - b.sortOrder),
        products: db.products,
        heroBanners: db.heroBanners,
        promoBanners: db.promoBanners,
      });
    } catch {
      res.status(500).json({ error: 'Failed to load storefront data.' });
    }
  });

  // Create order & optionally initiate PayPlus UAT Payment Session
  app.post('/api/orders', async (req, res) => {
    try {
      const body = req.body as {
        items?: Array<{ productId?: string; quantity?: number; variant?: string }>;
        customer?: Partial<CustomerInfo>;
        paymentMethod?: PaymentMethod;
        platformType?: 'WEB' | 'MOBILE';
        notes?: string;
      };

      if (!Array.isArray(body.items) || body.items.length === 0) {
        res.status(400).json({ error: 'Cart is empty.' });
        return;
      }

      const c = body.customer;
      if (
        !c ||
        !c.firstname?.trim() ||
        !c.lastname?.trim() ||
        !c.email?.trim() ||
        !c.phoneNumber?.trim() ||
        !c.address?.trim() ||
        !c.city?.trim()
      ) {
        res.status(400).json({ error: 'Please complete all required customer and delivery fields.' });
        return;
      }

      const paymentMethod: PaymentMethod = body.paymentMethod === 'COD' ? 'COD' : 'PAYPLUS_UAT';

      // Recompute authoritative order totals on server
      const created = await updateDb((db) => {
        const verifiedItems: OrderItem[] = [];
        let subtotal = 0;

        for (const reqItem of body.items!) {
          const qty = Math.max(1, Math.min(50, Math.floor(Number(reqItem.quantity || 1))));
          const product = db.products.find((p) => p.id === reqItem.productId);
          if (!product) {
            throw new Error(`Product not found: ${reqItem.productId}`);
          }
          if (product.stock < qty) {
            throw new Error(`Insufficient stock for ${product.title}`);
          }
          const lineTotal = product.price * qty;
          subtotal += lineTotal;
          verifiedItems.push({
            productId: product.id,
            title: product.title,
            sku: product.sku,
            variant: typeof reqItem.variant === 'string' ? reqItem.variant.slice(0, 80) : undefined,
            unitPrice: product.price,
            quantity: qty,
            lineTotal,
          });
        }

        const deliveryFee =
          subtotal >= db.settings.freeDeliveryThreshold ? 0 : db.settings.deliveryFee;
        const totalAmount = subtotal + deliveryFee;

        // Deduct stock
        for (const item of verifiedItems) {
          const prod = db.products.find((p) => p.id === item.productId);
          if (prod) prod.stock = Math.max(0, prod.stock - item.quantity);
        }

        const now = new Date().toISOString();
        const orderNumber = `TNG-${Date.now().toString().slice(-6)}${Math.floor(10 + Math.random() * 89)}`;

        const order: Order = {
          id: `ord-${crypto.randomUUID().slice(0, 8)}`,
          orderNumber,
          customer: {
            firstname: c.firstname!.trim().slice(0, 100),
            lastname: c.lastname!.trim().slice(0, 100),
            email: c.email!.trim().slice(0, 100),
            phoneNumber: c.phoneNumber!.trim().slice(0, 50),
            dialCode: (c.dialCode || '+94').trim().slice(0, 10),
            nic: (c.nic || '').trim().slice(0, 20),
            address: c.address!.trim().slice(0, 250),
            city: c.city!.trim().slice(0, 80),
            postalCode: (c.postalCode || '').trim().slice(0, 20),
          },
          items: verifiedItems,
          subtotal,
          deliveryFee,
          totalAmount,
          paymentMethod,
          paymentStatus: paymentMethod === 'COD' ? 'COD_PENDING' : 'PENDING',
          orderStatus: paymentMethod === 'COD' ? 'CONFIRMED' : 'PENDING',
          notes: typeof body.notes === 'string' ? body.notes.trim().slice(0, 300) : undefined,
          createdAt: now,
          updatedAt: now,
        };

        db.orders.unshift(order);
        return { order, settings: { ...db.settings } };
      });

      if (paymentMethod === 'COD') {
        res.status(201).json({
          order: created.order,
          paymentMode: 'COD',
          redirectUrl: `/order-confirmation?orderId=${encodeURIComponent(created.order.orderNumber)}`,
        });
        return;
      }

      // Initiate PayPlus UAT v1.5 Payment Session
      const originUrl = getOriginFromRequest(req);
      const sessionResult = await createPayPlusPaymentSession({
        order: created.order,
        settings: created.settings,
        originUrl,
        platformType: body.platformType === 'MOBILE' ? 'MOBILE' : 'WEB',
      });

      await updateDb((db) => {
        db.payplusLogs.unshift(sessionResult.log);
        const ord = db.orders.find((o) => o.orderNumber === created.order.orderNumber);
        if (ord && sessionResult.gatewayReference) {
          ord.payplusReference = sessionResult.gatewayReference;
        }
      });

      res.status(201).json({
        order: created.order,
        paymentMode: sessionResult.mode,
        paymentUrl: sessionResult.paymentUrl,
        apiMessage: sessionResult.apiMessage,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to place order.';
      res.status(400).json({ error: msg });
    }
  });

  // Public Order Tracking (returns masked customer details for privacy)
  app.get('/api/orders/track/:orderNumber', async (req, res) => {
    try {
      const target = req.params.orderNumber.trim().toUpperCase();
      const db = await getDb();
      const order = db.orders.find((o) => o.orderNumber.toUpperCase() === target);
      if (!order) {
        res.status(404).json({ error: 'Order not found. Please check your Order ID.' });
        return;
      }
      const log = db.payplusLogs.find((l) => l.orderId.toUpperCase() === target);
      res.json({
        orderNumber: order.orderNumber,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        customerFirstName: order.customer.firstname,
        city: order.customer.city,
        items: order.items,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        totalAmount: order.totalAmount,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
        payplusReference: order.payplusReference || log?.gatewayReference,
        payplusMode: log?.mode,
        payplusEnv: log?.environment,
      });
    } catch {
      res.status(500).json({ error: 'Failed to retrieve order tracking.' });
    }
  });

  // Public Contact Inquiry Endpoint
  app.post('/api/contact', async (req, res) => {
    try {
      const { name, email, phone, subject, message } = req.body as {
        name?: string;
        email?: string;
        phone?: string;
        subject?: string;
        message?: string;
      };
      if (!name?.trim() || !email?.trim() || !message?.trim()) {
        res.status(400).json({ error: 'Name, email, and message are required.' });
        return;
      }
      const ticketId = `TKT-${Date.now().toString().slice(-6)}`;
      await updateDb((db) => {
        if (!Array.isArray(db.contactInquiries)) db.contactInquiries = [];
        db.contactInquiries.unshift({
          id: `inq-${crypto.randomUUID().slice(0, 8)}`,
          ticketId,
          name: name.trim().slice(0, 100),
          email: email.trim().slice(0, 100),
          phone: (phone || '').trim().slice(0, 40),
          subject: (subject || 'General Inquiry').trim().slice(0, 100),
          message: message.trim().slice(0, 1000),
          createdAt: new Date().toISOString(),
        });
      });
      res.status(201).json({ ok: true, ticketId });
    } catch {
      res.status(500).json({ error: 'Unable to submit inquiry right now.' });
    }
  });

  // PayPlus UAT notifyUrl POST callback endpoint
  app.post('/api/payments/payplus/notify', async (req, res) => {
    try {
      const decoded = decodePayPlusBase64Payload(req.body);
      const nested = (
        decoded.data && typeof decoded.data === 'object' ? decoded.data : decoded
      ) as Record<string, unknown>;

      const orderId = String(nested.orderId ?? decoded.orderId ?? '').trim();
      const rawStatus = nested.status ?? nested.paymentStatus ?? decoded.status ?? 'PENDING';
      const refNo = String(
        nested.referenceNo ?? nested.transactionId ?? nested.paymentId ?? decoded.referenceNo ?? ''
      ).trim();

      if (!orderId) {
        res.status(400).json({ received: false, error: 'Missing orderId in notify payload.' });
        return;
      }

      const normalizedStatus = normalizePayPlusStatus(rawStatus);
      const now = new Date().toISOString();

      await updateDb((db) => {
        const order = db.orders.find((o) => o.orderNumber === orderId);
        if (order) {
          order.paymentStatus = normalizedStatus;
          if (normalizedStatus === 'PAID' && order.orderStatus === 'PENDING') {
            order.orderStatus = 'CONFIRMED';
          }
          if (refNo) order.payplusReference = refNo;
          order.updatedAt = now;
        }
        const log = db.payplusLogs.find((l) => l.orderId === orderId);
        if (log) {
          log.status = normalizedStatus;
          if (refNo) log.gatewayReference = refNo;
          log.rawCallback = decoded;
          log.updatedAt = now;
        }
      });

      res.json({ received: true, orderId, paymentStatus: normalizedStatus });
    } catch {
      res.status(400).json({ received: false, error: 'Malformed PayPlus notify payload.' });
    }
  });

  // Complete UAT Sandbox Simulator payment (only permitted for UAT_SIMULATOR logs)
  app.post('/api/payments/payplus/uat-complete', async (req, res) => {
    try {
      const { orderNumber, outcome } = req.body as {
        orderNumber?: string;
        outcome?: 'SUCCESS' | 'FAILED' | 'CANCELLED';
      };
      if (!orderNumber) {
        res.status(400).json({ error: 'orderNumber is required.' });
        return;
      }
      const result = await updateDb((db) => {
        const log = db.payplusLogs.find((l) => l.orderId === orderNumber);
        const order = db.orders.find((o) => o.orderNumber === orderNumber);
        if (!order || !log || log.mode !== 'UAT_SIMULATOR') {
          return { ok: false, error: 'UAT simulator session not found for this order.' };
        }
        const status = normalizePayPlusStatus(outcome || 'SUCCESS');
        const refNo = log.gatewayReference || `PP-UAT-${Date.now().toString().slice(-6)}`;
        const now = new Date().toISOString();
        order.paymentStatus = status;
        order.payplusReference = refNo;
        if (status === 'PAID' && order.orderStatus === 'PENDING') {
          order.orderStatus = 'CONFIRMED';
        } else if (status === 'CANCELLED') {
          order.orderStatus = 'CANCELLED';
        }
        order.updatedAt = now;

        log.status = status;
        log.gatewayReference = refNo;
        log.rawCallback = {
          orderId: orderNumber,
          status: outcome || 'SUCCESS',
          referenceNo: refNo,
          amount: order.totalAmount,
          currency: 'LKR',
          simulatedVia: 'PayPlus UAT Sandbox Portal',
          timestamp: now,
        };
        log.updatedAt = now;
        return { ok: true, status, refNo };
      });

      if (!result.ok) {
        res.status(400).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch {
      res.status(500).json({ error: 'Failed to process UAT sandbox action.' });
    }
  });

  // Public Payment Status Refresh (calls PayPlus Status API if configured)
  app.get('/api/payments/payplus/status/:orderNumber', async (req, res) => {
    try {
      const orderNumber = req.params.orderNumber.trim();
      const db = await getDb();
      const order = db.orders.find((o) => o.orderNumber === orderNumber);
      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }

      const inquiry = await queryPayPlusPaymentStatus({ orderNumber, settings: db.settings });
      if (inquiry.checkedLive && inquiry.status) {
        await updateDb((mutDb) => {
          const o = mutDb.orders.find((x) => x.orderNumber === orderNumber);
          if (o) {
            o.paymentStatus = inquiry.status!;
            if (inquiry.status === 'PAID' && o.orderStatus === 'PENDING') {
              o.orderStatus = 'CONFIRMED';
            }
            o.updatedAt = new Date().toISOString();
          }
          const log = mutDb.payplusLogs.find((x) => x.orderId === orderNumber);
          if (log) {
            log.status = inquiry.status!;
            log.rawCallback = inquiry.raw;
            log.updatedAt = new Date().toISOString();
          }
        });
      }

      const refreshedDb = await getDb();
      const latestOrder = refreshedDb.orders.find((o) => o.orderNumber === orderNumber);
      res.json({
        orderNumber,
        paymentStatus: latestOrder?.paymentStatus || order.paymentStatus,
        orderStatus: latestOrder?.orderStatus || order.orderStatus,
        checkedLive: inquiry.checkedLive,
        message: inquiry.message,
      });
    } catch {
      res.status(500).json({ error: 'Failed to check PayPlus status.' });
    }
  });

  // =========================================================================
  // ADMIN AUTH ROUTES (/api/admin/auth/*)
  // =========================================================================

  app.get('/api/admin/auth/status', async (req, res) => {
    try {
      const status = await isAdminConfigured();
      const token = extractBearerToken(req);
      const authenticated = verifyAdminToken(token);
      res.json({ ...status, authenticated });
    } catch {
      res.status(500).json({ error: 'Failed to check admin status.' });
    }
  });

  app.post('/api/admin/auth/bootstrap', async (req, res) => {
    try {
      const { password } = req.body as { password?: string };
      const claim = await claimInitialAdminPassword(password || '');
      if (!claim.ok) {
        res.status(400).json({ error: claim.error });
        return;
      }
      const { token, expiresAt } = issueAdminToken();
      res.status(201).json({ token, expiresAt });
    } catch {
      res.status(500).json({ error: 'Failed to initialize admin credentials.' });
    }
  });

  app.post('/api/admin/auth/login', async (req, res) => {
    try {
      const { password } = req.body as { password?: string };
      const valid = await verifyAdminCredentials(password || '');
      if (!valid) {
        res.status(401).json({ error: 'Invalid admin password.' });
        return;
      }
      const { token, expiresAt } = issueAdminToken();
      res.json({ token, expiresAt });
    } catch {
      res.status(500).json({ error: 'Login failed.' });
    }
  });

  // =========================================================================
  // PROTECTED ADMIN MANAGEMENT & REPORTS API (/api/admin/*)
  // =========================================================================

  app.get('/api/admin/reports', requireAdmin, async (_req, res) => {
    try {
      const db = await getDb();
      const report = buildAdminReport(db);
      res.json({
        report,
        payplusLogs: db.payplusLogs.slice(0, 40),
      });
    } catch {
      res.status(500).json({ error: 'Failed to build admin reports.' });
    }
  });

  app.get('/api/admin/reports/export', requireAdmin, async (_req, res) => {
    try {
      const db = await getDb();
      const csv = generateOrdersCsv(db.orders, db.payplusLogs);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="tapngrab-orders-report.csv"');
      res.send(csv);
    } catch {
      res.status(500).json({ error: 'Failed to export CSV report.' });
    }
  });

  app.get('/api/admin/orders', requireAdmin, async (_req, res) => {
    try {
      const db = await getDb();
      res.json({
        orders: db.orders,
        payplusLogs: db.payplusLogs,
      });
    } catch {
      res.status(500).json({ error: 'Failed to load orders.' });
    }
  });

  app.patch('/api/admin/orders/:id', requireAdmin, async (req, res) => {
    try {
      const { orderStatus, paymentStatus } = req.body as {
        orderStatus?: OrderStatus;
        paymentStatus?: Order['paymentStatus'];
      };
      const updated = await updateDb((db) => {
        const order = db.orders.find((o) => o.id === req.params.id || o.orderNumber === req.params.id);
        if (!order) return null;
        if (orderStatus) order.orderStatus = orderStatus;
        if (paymentStatus) order.paymentStatus = paymentStatus;
        order.updatedAt = new Date().toISOString();
        return order;
      });
      if (!updated) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      res.json({ order: updated });
    } catch {
      res.status(500).json({ error: 'Failed to update order.' });
    }
  });

  app.post('/api/admin/orders/:orderNumber/check-payplus', requireAdmin, async (req, res) => {
    try {
      const db = await getDb();
      const orderNumber = req.params.orderNumber;
      const inquiry = await queryPayPlusPaymentStatus({ orderNumber, settings: db.settings });
      if (inquiry.checkedLive && inquiry.status) {
        await updateDb((mutDb) => {
          const order = mutDb.orders.find((o) => o.orderNumber === orderNumber);
          if (order) {
            order.paymentStatus = inquiry.status!;
            if (inquiry.status === 'PAID' && order.orderStatus === 'PENDING') {
              order.orderStatus = 'CONFIRMED';
            }
            order.updatedAt = new Date().toISOString();
          }
          const log = mutDb.payplusLogs.find((l) => l.orderId === orderNumber);
          if (log) {
            log.status = inquiry.status!;
            log.rawCallback = inquiry.raw;
            log.updatedAt = new Date().toISOString();
          }
        });
      }
      res.json(inquiry);
    } catch {
      res.status(500).json({ error: 'PayPlus status check failed.' });
    }
  });

  // Products CRUD
  app.post('/api/admin/products', requireAdmin, async (req, res) => {
    try {
      const b = req.body as Partial<Product>;
      if (!b.title?.trim() || !b.categoryId || typeof b.price !== 'number' || b.price <= 0) {
        res.status(400).json({ error: 'Title, category, and positive price are required.' });
        return;
      }
      const created = await updateDb((db) => {
        const cat = db.categories.find((c) => c.id === b.categoryId);
        const orig = typeof b.originalPrice === 'number' && b.originalPrice >= b.price! ? b.originalPrice : b.price!;
        const discountPercent = orig > b.price! ? Math.round(((orig - b.price!) / orig) * 100) : 0;
        const product: Product = {
          id: `prod-${crypto.randomUUID().slice(0, 6)}`,
          title: b.title!.trim().slice(0, 120),
          sku: (b.sku || `TNG-${Date.now().toString().slice(-4)}`).trim().slice(0, 40),
          categoryId: b.categoryId!,
          categoryName: cat?.name || 'General',
          price: Math.round(b.price!),
          originalPrice: Math.round(orig),
          discountPercent,
          stock: Math.max(0, Math.floor(Number(b.stock ?? 20))),
          section: (b.section as ProductSection) || 'just_for_you',
          graphicKey: b.graphicKey || 'generic-box',
          imageUrl: sanitizeImageUrl(b.imageUrl),
          description: (b.description || '').trim().slice(0, 800),
          variants: Array.isArray(b.variants) ? b.variants.filter((v) => typeof v === 'string' && v.trim()) : undefined,
          featured: Boolean(b.featured),
          createdAt: new Date().toISOString(),
        };
        db.products.unshift(product);
        return product;
      });
      res.status(201).json({ product: created });
    } catch {
      res.status(500).json({ error: 'Failed to create product.' });
    }
  });

  app.put('/api/admin/products/:id', requireAdmin, async (req, res) => {
    try {
      const b = req.body as Partial<Product>;
      const updated = await updateDb((db) => {
        const prod = db.products.find((p) => p.id === req.params.id);
        if (!prod) return null;
        if (b.title !== undefined) prod.title = b.title.trim().slice(0, 120);
        if (b.sku !== undefined) prod.sku = b.sku.trim().slice(0, 40);
        if (b.categoryId !== undefined) {
          const cat = db.categories.find((c) => c.id === b.categoryId);
          prod.categoryId = b.categoryId;
          prod.categoryName = cat?.name || prod.categoryName;
        }
        if (typeof b.price === 'number' && b.price > 0) prod.price = Math.round(b.price);
        if (typeof b.originalPrice === 'number' && b.originalPrice > 0) {
          prod.originalPrice = Math.max(prod.price, Math.round(b.originalPrice));
        }
        prod.discountPercent =
          prod.originalPrice > prod.price
            ? Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100)
            : 0;
        if (typeof b.stock === 'number') prod.stock = Math.max(0, Math.floor(b.stock));
        if (b.section) prod.section = b.section;
        if (b.graphicKey) prod.graphicKey = b.graphicKey;
        if (b.imageUrl !== undefined) prod.imageUrl = sanitizeImageUrl(b.imageUrl);
        if (b.description !== undefined) prod.description = b.description.trim().slice(0, 800);
        if (Array.isArray(b.variants)) {
          prod.variants = b.variants.filter((v) => typeof v === 'string' && v.trim());
        }
        if (typeof b.featured === 'boolean') prod.featured = b.featured;
        return prod;
      });
      if (!updated) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      res.json({ product: updated });
    } catch {
      res.status(500).json({ error: 'Failed to update product.' });
    }
  });

  app.delete('/api/admin/products/:id', requireAdmin, async (req, res) => {
    try {
      const removed = await updateDb((db) => {
        const before = db.products.length;
        db.products = db.products.filter((p) => p.id !== req.params.id);
        return db.products.length < before;
      });
      if (!removed) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      res.json({ deleted: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete product.' });
    }
  });

  // Categories CRUD
  app.post('/api/admin/categories', requireAdmin, async (req, res) => {
    try {
      const { name, iconKey, accentColor } = req.body as {
        name?: string;
        iconKey?: string;
        accentColor?: string;
      };
      if (!name?.trim()) {
        res.status(400).json({ error: 'Category name is required.' });
        return;
      }
      const created = await updateDb((db) => {
        const slug = name
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        const cat = {
          id: `cat-${crypto.randomUUID().slice(0, 6)}`,
          name: name.trim().slice(0, 60),
          slug,
          iconKey: iconKey || 'tag',
          accentColor: accentColor || '#d9142b',
          sortOrder: db.categories.length + 1,
        };
        db.categories.push(cat);
        return cat;
      });
      res.status(201).json({ category: created });
    } catch {
      res.status(500).json({ error: 'Failed to create category.' });
    }
  });

  app.delete('/api/admin/categories/:id', requireAdmin, async (req, res) => {
    try {
      await updateDb((db) => {
        db.categories = db.categories.filter((c) => c.id !== req.params.id);
      });
      res.json({ deleted: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete category.' });
    }
  });

  // Banners update
  app.put('/api/admin/banners', requireAdmin, async (req, res) => {
    try {
      const { heroBanners, promoBanners } = req.body as {
        heroBanners?: typeof Array;
        promoBanners?: typeof Array;
      };
      const updated = await updateDb((db) => {
        if (Array.isArray(heroBanners)) db.heroBanners = heroBanners as typeof db.heroBanners;
        if (Array.isArray(promoBanners)) db.promoBanners = promoBanners as typeof db.promoBanners;
        return { heroBanners: db.heroBanners, promoBanners: db.promoBanners };
      });
      res.json(updated);
    } catch {
      res.status(500).json({ error: 'Failed to update banners.' });
    }
  });

  // Admin Settings & PayPlus UAT Gateway Config
  app.get('/api/admin/settings', requireAdmin, async (_req, res) => {
    try {
      const db = await getDb();
      const payplus = resolvePayPlusConfig(db.settings);
      res.json({
        site: {
          storeName: db.settings.storeName,
          domain: db.settings.domain,
          hotline: db.settings.hotline,
          email: db.settings.email,
          announcementText: db.settings.announcementText,
          deliveryFee: db.settings.deliveryFee,
          freeDeliveryThreshold: db.settings.freeDeliveryThreshold,
        },
        gateway: {
          payplusEnv: payplus.env,
          merchantId: payplus.merchantId,
          applicationKey: payplus.applicationKey,
          domain: payplus.domain,
          hasSecretKey: Boolean(payplus.secretKey),
          envManaged: payplus.envManaged,
        },
      });
    } catch {
      res.status(500).json({ error: 'Failed to fetch settings.' });
    }
  });

  app.put('/api/admin/settings', requireAdmin, async (req, res) => {
    try {
      const body = req.body as {
        site?: Partial<{
          storeName: string;
          domain: string;
          hotline: string;
          email: string;
          announcementText: string;
          deliveryFee: number;
          freeDeliveryThreshold: number;
        }>;
        gateway?: Partial<{
          payplusEnv: 'sandbox' | 'live';
          merchantId: string;
          applicationKey: string;
          secretKey: string;
          domain: string;
        }>;
      };

      await updateDb((db) => {
        if (body.site) {
          if (body.site.storeName !== undefined) db.settings.storeName = body.site.storeName.trim().slice(0, 60);
          if (body.site.domain !== undefined) db.settings.domain = body.site.domain.trim().slice(0, 80);
          if (body.site.hotline !== undefined) db.settings.hotline = body.site.hotline.trim().slice(0, 40);
          if (body.site.email !== undefined) db.settings.email = body.site.email.trim().slice(0, 80);
          if (body.site.announcementText !== undefined) {
            db.settings.announcementText = body.site.announcementText.trim().slice(0, 160);
          }
          if (typeof body.site.deliveryFee === 'number') {
            db.settings.deliveryFee = Math.max(0, Math.round(body.site.deliveryFee));
          }
          if (typeof body.site.freeDeliveryThreshold === 'number') {
            db.settings.freeDeliveryThreshold = Math.max(0, Math.round(body.site.freeDeliveryThreshold));
          }
        }
        if (body.gateway) {
          if (body.gateway.payplusEnv === 'sandbox' || body.gateway.payplusEnv === 'live') {
            db.settings.payplusEnv = body.gateway.payplusEnv;
          }
          if (body.gateway.merchantId !== undefined) {
            db.settings.payplusMerchantId = body.gateway.merchantId.trim();
          }
          if (body.gateway.applicationKey !== undefined) {
            db.settings.payplusApplicationKey = body.gateway.applicationKey.trim();
          }
          if (body.gateway.domain !== undefined) {
            db.settings.payplusDomain = body.gateway.domain.trim();
          }
          if (body.gateway.secretKey !== undefined && body.gateway.secretKey.trim().length > 0) {
            db.settings.payplusSecretKey = body.gateway.secretKey.trim();
          }
        }
      });

      const db = await getDb();
      const payplus = resolvePayPlusConfig(db.settings);
      res.json({
        saved: true,
        gateway: {
          payplusEnv: payplus.env,
          merchantId: payplus.merchantId,
          applicationKey: payplus.applicationKey,
          domain: payplus.domain,
          hasSecretKey: Boolean(payplus.secretKey),
          envManaged: payplus.envManaged,
        },
      });
    } catch {
      res.status(500).json({ error: 'Failed to save settings.' });
    }
  });

  // =========================================================================
  // VITE / STATIC SERVING & SPA FALLBACK
  // =========================================================================

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TapNGrab server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
