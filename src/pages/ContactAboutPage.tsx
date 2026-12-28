import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Home,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import type { PublicSiteSettings } from '../types';
import { formatLkr } from '../utils/format';

interface ContactAboutPageProps {
  settings: PublicSiteSettings;
  onNavigate: (path: string) => void;
}

export const ContactAboutPage: React.FC<ContactAboutPageProps> = ({
  settings,
  onNavigate,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Order & Delivery Inquiry');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sentRef, setSentRef] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError('');
    setSentRef('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = (await res.json()) as { ticketId?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to send inquiry.');
      setSentRef(data.ticketId || 'RECEIVED');
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-8 space-y-8">
      <div>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-4">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1 hover:text-[#d9142b] cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Home</span>
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-900 font-medium">Contact &amp; About Us</span>
        </nav>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            About {settings.storeName} &amp; Customer Support
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-3xl leading-relaxed">
            {settings.storeName} ({settings.domain}) connects Sri Lankan shoppers with verified home
            appliances, solar outdoor lighting, cordless workshop tools, electronics, and everyday
            essentials—delivered islandwide with Cash on Delivery and PayPlus online checkout.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Store Info, Delivery & Return Policy */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-slate-900">
              Reach Our Colombo Support Desk
            </h2>
            <div className="space-y-3 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#d9142b] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-900">Customer Hotline</p>
                  <p className="tabular-nums text-slate-600">{settings.hotline}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#d9142b] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-900">Support Email</p>
                  <p className="text-slate-600">{settings.email}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#d9142b] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-900">Operating Hours</p>
                  <p className="text-slate-600">Monday – Saturday, 8:30 AM – 6:30 PM IST</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#d9142b] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-900">Dispatch Center</p>
                  <p className="text-slate-600">Colombo 05, Western Province, Sri Lanka</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-slate-900">
              Shipping &amp; 7-Day Returns Policy
            </h2>
            <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <div className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <p>
                  <strong className="text-slate-900">Islandwide Delivery:</strong> Standard flat fee{' '}
                  {formatLkr(settings.deliveryFee)}, or{' '}
                  <strong className="text-slate-900">Free Delivery</strong> on orders above{' '}
                  {formatLkr(settings.freeDeliveryThreshold)}.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <p>
                  <strong className="text-slate-900">7-Day Replacement Guarantee:</strong> Unused
                  items in original packaging with manufacturing defects are eligible for free
                  exchange or full refund within 7 days of delivery.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Customer Inquiry Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div>
            <h2 className="font-display font-bold text-lg text-slate-900">
              Send Us a Message
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Questions about bulk BML solar orders, product warranties, or PayPlus payments? Write
              to our team directly.
            </p>
          </div>

          {sentRef && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Message received! Reference Ticket <strong className="font-mono">{sentRef}</strong>.
                Our support desk will respond shortly.
              </span>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Your Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Kavindu Silva"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#d9142b]"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.lk"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#d9142b]"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="077 123 4567"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#d9142b]"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Topic</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#d9142b]"
              >
                <option value="Order & Delivery Inquiry">Order &amp; Delivery Inquiry</option>
                <option value="PayPlus Payment Support">PayPlus Payment Support</option>
                <option value="Product Warranty & Returns">Product Warranty &amp; Returns</option>
                <option value="Wholesale / BML Solar Quote">Wholesale / BML Solar Quote</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1.5">Message *</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Include your Order ID (if applicable) and how we can help..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#d9142b]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={sending}
            className="px-6 py-3 rounded-xl bg-[#d9142b] hover:bg-[#b80f23] text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span>{sending ? 'Sending...' : 'Send Inquiry'}</span>
          </button>
        </form>
      </div>
    </main>
  );
};
