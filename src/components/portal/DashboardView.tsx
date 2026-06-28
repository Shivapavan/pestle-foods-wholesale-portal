import React, { useState } from 'react';
import { usePortalState } from '../../lib/PortalStateContext';
import {
  DollarSign, TrendingUp, ShoppingCart, Clock,
  ArrowRight, AlertTriangle, CheckCircle, Package,
  RefreshCw, X, Sparkles, TrendingDown, Box
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardViewProps {
  setActiveTab: (tab: string) => void;
}

/* ── Static price-list data ──────────────────────────────────────── */
const PRICE_LIST_UPDATES = {
  newProducts: [
    { name: 'Fresh Paneer Block', packSize: '12/400g', price: 58 },
    { name: 'Araku Cold Brew Beans', packSize: '12/200g', price: 92 },
    { name: 'Kashmiri Chili Powder', packSize: '24/200g', price: 54 },
  ],
  priceDrops: [
    { name: 'Malai Paneer', oldPrice: 52, newPrice: 48 },
    { name: 'Araku Signature Roast', oldPrice: 80, newPrice: 72 },
    { name: 'European Style Butter', oldPrice: 84, newPrice: 78 },
  ],
  backInStock: [
    { name: 'Probiotic Curd', packSize: '24/200g' },
  ],
};

/* ── Price List Modal ────────────────────────────────────────────── */
const PriceListModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <AnimatePresence>
    <motion.div
      key="backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ background: 'rgba(12,7,1,0.55)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <motion.div
        key="modal"
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.97 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-lg rounded-2xl overflow-hidden"
        style={{ background: '#161929', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 24px 64px rgba(0,0,0,0.6), 0 4px 16px rgba(0,0,0,0.4)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <div>
            <h2 className="font-bold text-lg text-white leading-tight">
              What's new on the price list
            </h2>
            <p className="text-[11px] font-medium mt-0.5" style={{ color: '#64748B' }}>
              Effective this week · All prices per case
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg transition-all"
            style={{ color: '#64748B', border: '1px solid rgba(255,255,255,0.08)' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)'; (e.currentTarget as HTMLElement).style.color = '#E2E8F0'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ''; (e.currentTarget as HTMLElement).style.color = '#64748B'; }}
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">

          {/* ── New Products ─────────────────────────────────── */}
          <div
            className="rounded-xl p-4 space-y-3"
            style={{ background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.18)' }}
          >
            <div className="flex items-center gap-2">
              <Sparkles size={15} style={{ color: '#34D399' }} strokeWidth={2} />
              <span className="font-bold text-sm" style={{ color: '#6EE7B7' }}>New products</span>
            </div>
            <div className="space-y-2">
              {PRICE_LIST_UPDATES.newProducts.map((p) => (
                <div key={p.name} className="flex items-center justify-between text-sm">
                  <span className="text-white font-medium">
                    {p.name}
                    <span className="font-normal ml-1" style={{ color: '#64748B' }}>— {p.packSize}</span>
                  </span>
                  <span className="font-bold" style={{ color: '#34D399' }}>${p.price}/case</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Price Drops ──────────────────────────────────── */}
          <div
            className="rounded-xl p-4 space-y-3"
            style={{ background: 'rgba(234,88,12,0.07)', border: '1px solid rgba(234,88,12,0.18)' }}
          >
            <div className="flex items-center gap-2">
              <TrendingDown size={15} style={{ color: '#FB923C' }} strokeWidth={2} />
              <span className="font-bold text-sm" style={{ color: '#FDBA74' }}>Price drops</span>
            </div>
            <div className="space-y-2">
              {PRICE_LIST_UPDATES.priceDrops.map((p) => (
                <div key={p.name} className="flex items-center justify-between text-sm">
                  <span className="text-white font-medium">{p.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="line-through text-xs font-mono" style={{ color: '#64748B' }}>${p.oldPrice}</span>
                    <span className="text-[11px]" style={{ color: '#64748B' }}>→</span>
                    <span className="font-bold" style={{ color: '#FB923C' }}>${p.newPrice}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Back in Stock ─────────────────────────────────── */}
          <div
            className="rounded-xl p-4 space-y-3"
            style={{ background: 'rgba(34,211,238,0.07)', border: '1px solid rgba(34,211,238,0.18)' }}
          >
            <div className="flex items-center gap-2">
              <Box size={15} style={{ color: '#22D3EE' }} strokeWidth={2} />
              <span className="font-bold text-sm" style={{ color: '#67E8F9' }}>Back in stock</span>
            </div>
            <div className="space-y-2">
              {PRICE_LIST_UPDATES.backInStock.map((p) => (
                <div key={p.name} className="flex items-center justify-between text-sm">
                  <span className="text-white font-medium">
                    {p.name}
                    <span className="font-normal ml-1" style={{ color: '#64748B' }}>— {p.packSize}</span>
                  </span>
                  <span
                    className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                    style={{ background: 'rgba(34,211,238,0.12)', color: '#22D3EE', border: '1px solid rgba(34,211,238,0.25)' }}
                  >
                    Available now
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 flex items-center justify-between" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          <p className="text-[11px] font-medium" style={{ color: '#475569' }}>
            Price changes apply to new orders only
          </p>
          <button
            onClick={() => { onClose(); }}
            className="btn-spice px-4 py-2 text-xs rounded-lg"
          >
            Got it
          </button>
        </div>
      </motion.div>
    </motion.div>
  </AnimatePresence>
);

/* ── Stagger variants for stat cards ─────────────────────────────── */
const statContainerVariants = {
  animate: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

const statItemVariants = {
  initial: { opacity: 0, y: 20, scale: 0.97 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring' as const, stiffness: 360, damping: 26, mass: 0.75 },
  },
};

/* ── Dashboard ───────────────────────────────────────────────────── */
export const DashboardView: React.FC<DashboardViewProps> = ({ setActiveTab }) => {
  const { currentUser, orders, invoices, payInvoice } = usePortalState();
  const [showPaySuccess, setShowPaySuccess] = useState(false);
  const [showPriceList, setShowPriceList] = useState(false);

  const statusColors = {
    pending:    'bg-amber-100 text-amber-900 border-amber-200',
    confirmed:  'bg-blue-100 text-blue-900 border-blue-200',
    processing: 'bg-indigo-100 text-indigo-900 border-indigo-200',
    shipped:    'bg-purple-100 text-purple-900 border-purple-200',
    delivered:  'bg-emerald-100 text-emerald-900 border-emerald-200',
    cancelled:  'bg-red-100 text-red-900 border-red-200'
  };

  const pastDueInvoice = invoices.find(inv => inv.status === 'past_due');

  const handleSettlePastDue = () => {
    if (pastDueInvoice) {
      payInvoice(pastDueInvoice.id);
      setShowPaySuccess(true);
      setTimeout(() => setShowPaySuccess(false), 4000);
    }
  };

  const stats = [
    {
      label: 'Account Balance',
      value: `$${(currentUser.accountBalance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      iconStyle: { background: 'rgba(99,102,241,0.15)', color: '#818CF8' },
      desc: 'Total outstanding invoices'
    },
    {
      label: 'Credit Limit',
      value: `$${(currentUser.creditLimit || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      icon: TrendingUp,
      iconStyle: { background: 'rgba(34,211,238,0.12)', color: '#22D3EE' },
      desc: 'Available wholesale line'
    },
    {
      label: 'Total Orders',
      value: orders.length,
      icon: ShoppingCart,
      iconStyle: { background: 'rgba(139,92,246,0.12)', color: '#A78BFA' },
      desc: 'All-time orders placed'
    },
    {
      label: 'Past Due Balance',
      value: currentUser.pastDue ? `$${(currentUser.pastDueAmount || 0).toFixed(2)}` : 'All Clear',
      icon: Clock,
      iconStyle: currentUser.pastDue
        ? { background: 'rgba(239,68,68,0.12)', color: '#F87171' }
        : { background: 'rgba(16,185,129,0.12)', color: '#34D399' },
      desc: currentUser.pastDue ? `${currentUser.pastDueDays} days in arrears` : 'Account in good standing'
    }
  ];

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Price List Modal */}
      {showPriceList && <PriceListModal onClose={() => setShowPriceList(false)} />}

      {/* Past due alert */}
      {currentUser.pastDue && pastDueInvoice && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-5 py-4 rounded-xl bg-red-600 border border-red-700 shadow-md">
          <div className="flex items-start gap-3.5">
            <AlertTriangle size={20} className="text-white flex-shrink-0 mt-0.5" strokeWidth={2.5} />
            <div>
              <h3 className="font-heading font-bold text-sm text-white leading-tight">
                Overdue Payment — ${currentUser.pastDueAmount?.toFixed(2)} is {currentUser.pastDueDays} days past due
              </h3>
              <p className="text-red-100 text-xs mt-0.5 font-medium">
                Settle now to restore full ordering capacity on your account.
              </p>
            </div>
          </div>
          <button
            onClick={handleSettlePastDue}
            className="flex-shrink-0 px-5 py-2.5 bg-white hover:bg-red-50 text-red-700 font-heading font-bold text-xs rounded-lg shadow transition-all hover:-translate-y-0.5"
          >
            Settle Now
          </button>
        </div>
      )}

      {showPaySuccess && (
        <div className="flex items-center gap-4 px-5 py-4 rounded-xl bg-emerald-50 border border-emerald-200 animate-fade-in">
          <CheckCircle size={20} className="text-emerald-600 flex-shrink-0" />
          <div>
            <h3 className="font-heading font-bold text-sm text-emerald-900 leading-tight">Payment Settled Successfully</h3>
            <p className="text-xs text-emerald-700 font-medium mt-0.5">
              Your past due balance has been cleared. Your full credit line is now restored.
            </p>
          </div>
        </div>
      )}

      {/* Welcome hero */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-3xl sm:text-4xl leading-tight">
            <span className="text-gradient-gold">Good morning,</span>{' '}
            <span className="text-brand-espresso">{currentUser.businessName}</span>
          </h1>
          <p className="text-sm text-brand-sage mt-1.5 font-medium">
            Partner Contact: <span className="text-brand-espresso font-semibold">Sanjay Kumar</span> · Authorized Wholesale Account
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Price list updates button */}
          <button
            onClick={() => setShowPriceList(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all hover:-translate-y-0.5 relative"
            style={{
              background: 'rgba(99,102,241,0.08)',
              border: '1px solid rgba(99,102,241,0.25)',
              color: '#818CF8',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,0.15)';
              (e.currentTarget as HTMLElement).style.borderColor = 'rgba(99,102,241,0.45)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,0.08)';
              (e.currentTarget as HTMLElement).style.borderColor = 'rgba(99,102,241,0.25)';
            }}
          >
            <RefreshCw size={13} />
            <span>Price list updates</span>
            <span
              className="w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center leading-none"
              style={{ background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)', color: '#fff' }}
            >
              {PRICE_LIST_UPDATES.newProducts.length + PRICE_LIST_UPDATES.priceDrops.length + PRICE_LIST_UPDATES.backInStock.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className="btn-spice inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs"
          >
            <Package size={14} className="opacity-90" />
            <span>Browse Catalog</span>
          </button>
        </div>
      </div>

      {/* Stats row */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        variants={statContainerVariants}
        initial="initial"
        animate="animate"
      >
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={idx}
              variants={statItemVariants}
              whileHover={{ y: -5, transition: { type: 'spring', stiffness: 400, damping: 22 } }}
              className="rounded-xl p-5 soft-shadow cursor-default"
              style={{ background: '#161929', border: '1px solid rgba(255,255,255,0.07)' }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLElement;
                el.style.borderColor = 'rgba(99,102,241,0.3)';
                el.style.boxShadow = '0 12px 40px rgba(5,6,18,0.55), 0 0 0 1px rgba(99,102,241,0.12)';
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLElement;
                el.style.borderColor = 'rgba(255,255,255,0.07)';
                el.style.boxShadow = '';
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] font-bold tracking-widest uppercase" style={{ color: '#475569' }}>{stat.label}</p>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={(stat as any).iconStyle}>
                  <Icon size={16} strokeWidth={2} />
                </div>
              </div>
              <p className="text-2xl font-bold tracking-tight leading-none text-white">
                {stat.value}
              </p>
              <p className="text-[11px] font-medium mt-2 leading-snug" style={{ color: '#475569' }}>
                {stat.desc}
              </p>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Activity section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Orders — 2/3 */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-brand-cream-dark/60 soft-shadow">
          <div className="flex items-center justify-between px-6 py-4 border-b border-brand-cream-dark">
            <h3 className="font-heading font-bold text-base text-brand-espresso">Recent Orders</h3>
            <button
              onClick={() => setActiveTab('orders')}
              className="text-[11px] font-bold text-brand-amber hover:text-brand-amber-light flex items-center gap-1 transition-colors"
            >
              View All
              <ArrowRight size={12} />
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="py-14 text-center">
              <ShoppingCart size={32} className="mx-auto mb-3 text-brand-sage/25" />
              <p className="text-sm text-brand-sage font-medium">No orders yet. Start your first wholesale order!</p>
            </div>
          ) : (
            <div className="divide-y divide-brand-cream-dark/40">
              {orders.slice(0, 4).map((order) => (
                <div
                  key={order.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-brand-cream/30 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[11px] font-bold text-brand-espresso bg-brand-cream px-2 py-0.5 rounded border border-brand-cream-dark">
                        {order.orderNumber}
                      </span>
                      <span className="text-[11px] text-brand-sage font-medium">
                        {new Date(order.createdDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span className="text-[11px] text-brand-sage">
                        · {order.items.reduce((s, i) => s + i.quantity, 0)} cases
                      </span>
                    </div>
                    <p className="text-[11px] text-brand-sage/80 font-medium mt-1 truncate max-w-xs">
                      {order.items.map(item => item.name).join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-sm text-brand-forest font-heading">
                      ${order.total.toFixed(2)}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border capitalize ${(statusColors as any)[order.status] || 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Payments — 1/3 */}
        <div className="bg-white rounded-xl border border-brand-cream-dark/60 soft-shadow flex flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-brand-cream-dark">
            <h3 className="font-heading font-bold text-base text-brand-espresso">Pending Payments</h3>
            <button
              onClick={() => setActiveTab('invoices')}
              className="text-[11px] font-bold text-brand-amber hover:text-brand-amber-light flex items-center gap-1 transition-colors"
            >
              Pay
              <ArrowRight size={12} />
            </button>
          </div>

          <div className="flex-1 px-4 py-3 space-y-2">
            {invoices.filter(inv => inv.status !== 'paid').slice(0, 4).map((inv) => (
              <div
                key={inv.id}
                className="flex justify-between items-center py-2.5 px-3 rounded-lg bg-brand-cream/40 border border-brand-cream-dark/30 hover:bg-brand-cream/60 transition-colors"
              >
                <div>
                  <p className="font-mono text-[11px] font-bold text-brand-espresso leading-none">{inv.invoiceNumber}</p>
                  <p className="text-[10px] text-brand-sage font-medium mt-0.5">
                    Due {new Date(inv.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[13px] text-brand-espresso font-heading leading-none">${inv.amount.toFixed(2)}</p>
                  <span className={`text-[9px] font-bold uppercase mt-0.5 block ${inv.status === 'past_due' ? 'text-red-500' : 'text-brand-amber'}`}>
                    {inv.status === 'past_due' ? 'Overdue' : 'Unpaid'}
                  </span>
                </div>
              </div>
            ))}

            {invoices.filter(inv => inv.status !== 'paid').length === 0 && (
              <div className="py-10 text-center">
                <CheckCircle size={28} className="mx-auto mb-2 text-emerald-400" />
                <p className="text-xs text-brand-sage font-medium">All invoices settled!</p>
              </div>
            )}
          </div>

          <div className="px-5 py-3.5 border-t border-brand-cream-dark mt-auto">
            <div className="flex items-center justify-between text-[11px] text-brand-sage font-medium">
              <span>Payment terms: Net 14</span>
              <button
                onClick={() => setActiveTab('invoices')}
                className="text-brand-forest hover:text-brand-forest-light font-bold transition-colors"
              >
                Pay Invoices →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
