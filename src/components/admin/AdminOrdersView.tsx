import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { usePortalState } from '../../lib/PortalStateContext';
import { Order, OrderStatus, ItemFulfillmentStatus } from '../../types';
import { sendEmail, buildQtyChangeHtml, buildQtyChangePlain } from '../../lib/emailService';
import {
  ClipboardList, CheckCircle, Truck, PackageCheck,
  AlertTriangle, Package, X, Check, Ban, Pencil, Mail,
  ChevronRight, Send, Loader,
} from 'lucide-react';

interface AdminOrdersViewProps {
  onShowToast: (title: string, desc: string) => void;
}

// ── Fulfillment stepper ───────────────────────────────────────────────────────
const STEPS = [
  { label: 'Order Received',     icon: ClipboardList, status: 'pending'    },
  { label: 'Started Processing', icon: CheckCircle,   status: 'confirmed'  },
  { label: 'Loaded on Truck',    icon: Package,       status: 'processing' },
  { label: 'Shipped',            icon: Truck,         status: 'shipped'    },
  { label: 'Delivered',          icon: PackageCheck,  status: 'delivered'  },
] as const;

const STATUS_IDX: Record<string, number> = {
  pending: 0, confirmed: 1, processing: 2, shipped: 3, delivered: 4,
};

function FulfillmentStepper({ status }: { status: OrderStatus }) {
  const isCancelled = status === 'cancelled';
  const currentIdx  = STATUS_IDX[status] ?? 0;
  const isComplete  = status === 'delivered';
  const linePercent = isComplete ? 100 : isCancelled ? 0 : (currentIdx / (STEPS.length - 1)) * 100;

  return (
    <div className="px-1 py-4">
      {isCancelled && (
        <div className="flex items-center justify-center gap-2 py-3 rounded-xl text-[11px] font-semibold" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.18)', color: '#F87171' }}>
          <X size={13} /> Order has been cancelled — no further fulfillment steps
        </div>
      )}
      {!isCancelled && (
        <div className="relative flex items-start justify-between">
          <div className="absolute top-[18px] left-[calc(10%)] right-[calc(10%)] h-[2px] rounded-full" style={{ background: 'rgba(255,255,255,0.07)' }} />
          <motion.div
            className="absolute top-[18px] left-[calc(10%)] h-[2px] rounded-full origin-left"
            style={{
              right: `calc(${100 - linePercent}% * 0.8)`,
              background: isComplete ? 'linear-gradient(90deg,#4F46E5,#10B981)' : 'linear-gradient(90deg,#4F46E5,#818CF8)',
            }}
            initial={false} animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          />
          {STEPS.map((step, i) => {
            const Icon     = step.icon;
            const isDone   = i < currentIdx || isComplete;
            const isActive = i === currentIdx && !isComplete;
            return (
              <div key={step.status} className="flex flex-col items-center gap-2 z-10" style={{ width: '20%' }}>
                <motion.div
                  className="relative flex items-center justify-center rounded-full flex-shrink-0"
                  style={{
                    width: 36, height: 36,
                    background: isDone ? 'linear-gradient(135deg,#4F46E5,#10B981)' : isActive ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.05)',
                    border: isDone ? 'none' : isActive ? '2px solid #6366F1' : '2px solid rgba(255,255,255,0.1)',
                    boxShadow: isActive ? '0 0 0 4px rgba(99,102,241,0.15)' : 'none',
                  }}
                  animate={isActive ? { boxShadow: ['0 0 0 4px rgba(99,102,241,0.15)', '0 0 0 7px rgba(99,102,241,0.07)', '0 0 0 4px rgba(99,102,241,0.15)'] } : {}}
                  transition={isActive ? { duration: 2, repeat: Infinity, ease: 'easeInOut' } : {}}
                >
                  {isDone ? <CheckCircle size={16} style={{ color: '#fff' }} /> : <Icon size={15} style={{ color: isActive ? '#818CF8' : 'rgba(148,163,184,0.3)' }} />}
                </motion.div>
                <span className="text-center leading-tight font-semibold" style={{ fontSize: '9.5px', color: isDone ? '#A5B4FC' : isActive ? '#E2E8F0' : 'rgba(148,163,184,0.3)', maxWidth: 72 }}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Email preview modal ───────────────────────────────────────────────────────
type EmailData = {
  orderNumber: string;
  customerName: string;
  businessName: string;
  buyerEmail: string;
  itemName: string;
  oldQty: number;
  newQty: number;
  itemPrice: number;
  newTotal: number;
  // pending — applied only after email is confirmed
  pendingOrderId: string;
  pendingItemIdx: number;
};

function EmailPreviewModal({ data, onSend, onClose }: { data: EmailData; onSend: () => void; onClose: () => void }) {
  const [sending, setSending] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const reduced = data.newQty < data.oldQty;

  const handleSend = async () => {
    setSending(true);
    setError(null);
    try {
      const testEmail = import.meta.env.VITE_TEST_EMAIL || 'shivapavankumar@gmail.com';
      const qtyParams = {
        businessName: data.businessName,
        orderNumber:  data.orderNumber,
        itemName:     data.itemName,
        oldQty:       data.oldQty,
        newQty:       data.newQty,
        newTotal:     data.newTotal,
      };
      await sendEmail({
        to_email:      testEmail,
        subject:       `Order Update — ${data.orderNumber} (qty adjustment)`,
        message_html:  buildQtyChangeHtml(qtyParams),
        message_plain: buildQtyChangePlain(qtyParams),
      });
      onSend();
    } catch (err: unknown) {
      setSending(false);
      setError(err instanceof Error ? err.message : 'Send failed. Check the console for details.');
    }
  };

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 320, damping: 28 } }}
        exit={{ opacity: 0, y: 12, scale: 0.97, transition: { duration: 0.15 } }}
        className="w-full max-w-lg rounded-2xl flex flex-col"
        style={{
          background: '#1A1D2E',
          border: '1px solid rgba(99,102,241,0.25)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
          maxHeight: 'calc(100vh - 48px)',
        }}
      >
        {/* Modal header — sticky */}
        <div className="flex-shrink-0 px-5 py-4 flex items-center justify-between rounded-t-2xl" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(99,102,241,0.08)' }}>
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.2)' }}>
              <Mail size={13} style={{ color: '#818CF8' }} />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Customer Notification Draft</p>
              <p className="text-[10px]" style={{ color: 'rgba(148,163,184,0.5)' }}>Review before sending</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg transition-colors hover:bg-white/10">
            <X size={14} style={{ color: 'rgba(148,163,184,0.6)' }} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {/* Email metadata */}
          <div className="px-5 py-3 space-y-1.5 text-xs" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)' }}>
            {[
              { label: 'From',    value: 'Pestle Foods Orders <orders@pestlefoods.com>' },
              { label: 'To',      value: `${data.customerName} <${data.buyerEmail}>` },
              { label: 'Subject', value: `Order Update — ${data.orderNumber} (qty adjustment)` },
            ].map(row => (
              <div key={row.label} className="flex gap-3">
                <span className="font-bold w-12 flex-shrink-0" style={{ color: 'rgba(148,163,184,0.45)' }}>{row.label}</span>
                <span style={{ color: 'rgba(226,232,240,0.8)' }}>{row.value}</span>
              </div>
            ))}
          </div>

          {/* Email body */}
          <div className="px-5 py-4 text-xs leading-relaxed space-y-3" style={{ color: 'rgba(203,213,225,0.85)' }}>
            <p>Dear <strong style={{ color: '#E2E8F0' }}>{data.customerName}</strong>,</p>
            <p>
              Thank you for your order <strong style={{ color: '#E2E8F0' }}>{data.orderNumber}</strong>.
              We are writing to inform you of a quantity adjustment that was necessary due to current stock availability.
            </p>

            {/* Change summary box */}
            <div className="rounded-xl p-3.5 space-y-2" style={{ background: reduced ? 'rgba(245,158,11,0.07)' : 'rgba(99,102,241,0.07)', border: `1px solid ${reduced ? 'rgba(245,158,11,0.2)' : 'rgba(99,102,241,0.2)'}` }}>
              <p className="font-bold text-[11px]" style={{ color: reduced ? '#FCD34D' : '#818CF8' }}>
                {reduced ? '⚠ Quantity Reduced' : '✎ Quantity Updated'}
              </p>
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span style={{ color: 'rgba(148,163,184,0.6)' }}>Item</span>
                  <span style={{ color: '#E2E8F0', fontWeight: 600 }}>{data.itemName}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'rgba(148,163,184,0.6)' }}>Ordered qty</span>
                  <span style={{ color: '#F87171', textDecoration: 'line-through' }}>{data.oldQty} cases</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'rgba(148,163,184,0.6)' }}>Adjusted qty</span>
                  <span style={{ color: '#34D399', fontWeight: 700 }}>{data.newQty} cases</span>
                </div>
                <div className="flex justify-between pt-1" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <span style={{ color: 'rgba(148,163,184,0.6)' }}>New order total</span>
                  <span style={{ color: '#E2E8F0', fontWeight: 700 }}>${data.newTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <p>
              {reduced
                ? `We apologize for any inconvenience. We currently have only ${data.newQty} case${data.newQty !== 1 ? 's' : ''} of ${data.itemName} available. Your invoice has been adjusted accordingly — a revised invoice will be sent separately.`
                : `Your order has been updated. The revised quantity for ${data.itemName} is now ${data.newQty} case${data.newQty !== 1 ? 's' : ''}.`
              }
            </p>
            <p>
              If you have any questions, please reply to this email or call our wholesale team directly.
              We appreciate your continued partnership with Pestle Foods.
            </p>
            <p style={{ color: 'rgba(148,163,184,0.55)' }}>
              — Pestle Foods Wholesale Team<br />
              orders@pestlefoods.com
            </p>
          </div>
        </div>

        {/* Actions — sticky at bottom */}
        <div className="flex-shrink-0 px-5 pb-4 pt-3 rounded-b-2xl space-y-2" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', background: '#1A1D2E' }}>
          {error && (
            <p className="text-[10px] font-medium text-center px-2 py-1.5 rounded-lg"
               style={{ background: 'rgba(239,68,68,0.1)', color: '#F87171', border: '1px solid rgba(239,68,68,0.2)' }}>
              {error}
            </p>
          )}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={sending}
              className="flex-1 py-2.5 rounded-xl text-xs font-semibold transition-colors hover:bg-white/10 disabled:opacity-40"
              style={{ border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(148,163,184,0.7)' }}
            >
              Discard
            </button>
            <button
              onClick={handleSend}
              disabled={sending}
              className="flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ background: 'linear-gradient(135deg,#4F46E5,#6366F1)', color: '#fff', boxShadow: '0 4px 14px rgba(79,70,229,0.35)' }}
            >
              {sending
                ? <><Loader size={12} className="animate-spin" /> Sending…</>
                : <><Send size={12} /> Send to Customer</>
              }
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body
  );
}

// ── Per-item status config ─────────────────────────────────────────────────────
const ITEM_STATUS_CONFIG: Record<ItemFulfillmentStatus, { label: string; color: string; bg: string; border: string }> = {
  ok:      { label: 'Received',     color: '#34D399', bg: 'rgba(52,211,153,0.1)',  border: 'rgba(52,211,153,0.25)'  },
  missing: { label: 'Not on Truck', color: '#F87171', bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.25)'   },
  oos:     { label: 'Out of Stock', color: '#FCD34D', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.25)'  },
  damaged: { label: 'Damaged',      color: '#FB923C', bg: 'rgba(249,115,22,0.1)',  border: 'rgba(249,115,22,0.25)'  },
};

// ── Inline qty editor ──────────────────────────────────────────────────────────
function QtyEditor({
  value, onSave, onCancel,
}: { value: number; onSave: (v: number) => void; onCancel: () => void }) {
  const [val, setVal] = useState(String(value));
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); inputRef.current?.select(); }, []);

  const commit = () => {
    const n = parseInt(val, 10);
    if (!isNaN(n) && n > 0 && n !== value) onSave(n);
    else onCancel();
  };

  return (
    <div className="flex items-center gap-1 flex-shrink-0">
      <input
        ref={inputRef}
        type="number" min={1}
        value={val}
        onChange={e => setVal(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') onCancel(); }}
        className="w-14 text-center text-xs font-bold rounded-lg px-2 py-1 focus:outline-none"
        style={{ background: 'rgba(99,102,241,0.15)', border: '1.5px solid rgba(99,102,241,0.5)', color: '#E2E8F0' }}
      />
      <button
        onClick={commit}
        title="Save"
        className="w-6 h-6 rounded-md flex items-center justify-center transition-colors"
        style={{ background: 'rgba(52,211,153,0.15)', border: '1px solid rgba(52,211,153,0.3)' }}
      >
        <Check size={10} style={{ color: '#34D399' }} />
      </button>
      <button
        onClick={onCancel}
        title="Cancel"
        className="w-6 h-6 rounded-md flex items-center justify-center transition-colors"
        style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
      >
        <X size={10} style={{ color: '#F87171' }} />
      </button>
    </div>
  );
}

// ── Main view ─────────────────────────────────────────────────────────────────
export const AdminOrdersView: React.FC<AdminOrdersViewProps> = ({ onShowToast }) => {
  const { orders, updateOrderStatus, updateItemStatus, updateOrderItemQuantity } = usePortalState();
  const [filter, setFilter]         = useState<OrderStatus | 'all'>('all');
  const [editingItem, setEditingItem] = useState<{ orderId: string; itemIdx: number } | null>(null);
  const [emailModal, setEmailModal]   = useState<EmailData | null>(null);

  const filteredOrders = orders.filter(o => filter === 'all' || o.status === filter);

  const handleUpdateStatus = (orderId: string, status: OrderStatus) => {
    updateOrderStatus(orderId, status);
    const stepLabel = STEPS.find(s => s.status === status)?.label ?? status;
    onShowToast('Fulfillment Advanced', `Order moved to "${stepLabel}"`);
  };

  const handleQtySave = (order: Order, itemIdx: number, newQty: number) => {
    const item   = order.items[itemIdx];
    const oldQty = item.quantity;
    if (newQty === oldQty) { setEditingItem(null); return; }

    const newTotal = order.items.reduce((sum, it, i) =>
      sum + it.price * (i === itemIdx ? newQty : it.quantity), 0
    );

    setEditingItem(null);
    // Do NOT apply qty change yet — only apply after admin confirms the email
    setEmailModal({
      orderNumber:    order.orderNumber,
      customerName:   order.customerName,
      businessName:   order.businessName,
      buyerEmail:     'buyer@pestlefoods.com',
      itemName:       item.name,
      oldQty,
      newQty,
      itemPrice:      item.price,
      newTotal,
      pendingOrderId: order.id,
      pendingItemIdx: itemIdx,
    });
  };

  const statusBadge: Record<string, string> = {
    pending:    'bg-amber-100 text-amber-900 border-amber-200',
    confirmed:  'bg-blue-100 text-blue-900 border-blue-200',
    processing: 'bg-indigo-100 text-indigo-900 border-indigo-200',
    shipped:    'bg-purple-100 text-purple-900 border-purple-200',
    delivered:  'bg-emerald-100 text-emerald-900 border-emerald-200',
    cancelled:  'bg-red-100 text-red-900 border-red-200',
  };

  const nextAction: Partial<Record<OrderStatus, { label: string; next: OrderStatus; color: string }>> = {
    pending:    { label: 'Approve Order',    next: 'confirmed',  color: '#4F46E5' },
    confirmed:  { label: 'Start Processing', next: 'processing', color: '#6366F1' },
    processing: { label: 'Load on Truck',    next: 'shipped',    color: '#7C3AED' },
    shipped:    { label: 'Mark Delivered',   next: 'delivered',  color: '#10B981' },
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-heading font-bold text-2xl sm:text-3xl text-brand-espresso tracking-tight">
          Order Fulfillment Center
        </h1>
        <p className="text-sm text-brand-sage mt-1 font-medium">
          Process and fulfill incoming orders
        </p>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap border-b border-brand-cream-dark gap-1">
        {(['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-2.5 text-xs font-bold font-heading uppercase tracking-wider border-b-2 -mb-px transition-all ${
              filter === s ? 'border-brand-amber text-brand-amber' : 'border-transparent text-brand-sage hover:text-brand-espresso'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-brand-cream-dark/65 soft-shadow">
          <ClipboardList size={48} className="mx-auto mb-4 text-brand-sage/30" />
          <h3 className="font-heading font-bold text-lg text-brand-espresso">No Orders Found</h3>
          <p className="text-sm text-brand-sage mt-1">No wholesale orders under the "{filter}" status.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => {
            const action = nextAction[order.status];
            const canEdit = order.status !== 'delivered' && order.status !== 'cancelled';

            return (
              <div key={order.id} className="bg-white rounded-2xl border border-brand-cream-dark/60 p-6 soft-shadow space-y-0">

                {/* ── Order header ── */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-brand-cream-dark">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-brand-cream rounded-xl text-brand-sage flex-shrink-0">
                      <ClipboardList size={18} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-brand-espresso text-sm">{order.orderNumber}</span>
                        <span className="text-[10px] text-brand-sage font-mono">
                          {new Date(order.createdDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                      <p className="text-xs text-brand-sage font-medium mt-0.5">
                        Buyer: <span className="text-brand-espresso font-bold">{order.businessName}</span> · {order.customerName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold border capitalize ${statusBadge[order.status] ?? 'bg-gray-100'}`}>
                      {order.status}
                    </span>
                    <span className="font-bold text-brand-forest text-base font-heading">${order.total.toFixed(2)}</span>
                  </div>
                </div>

                {/* ── Stepper ── */}
                <div className="border-b border-brand-cream-dark/60">
                  <FulfillmentStepper status={order.status} />
                </div>

                {/* ── Items + Actions ── */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-5">

                  {/* Packing manifest */}
                  <div className="md:col-span-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[11px] font-bold text-brand-sage font-heading uppercase tracking-wider">Cart Packing Details</h4>
                      {(() => {
                        const st  = order.itemStatuses ?? {};
                        const qbd = order.itemQtyBreakdown ?? {};
                        const hasBd = Object.keys(qbd).length > 0;
                        if (hasBd) {
                          const totalOk      = order.items.reduce((s, _, i) => s + (qbd[i]?.ok      ?? 0), 0);
                          const totalMissing = order.items.reduce((s, _, i) => s + (qbd[i]?.missing ?? 0), 0);
                          const totalDamaged = order.items.reduce((s, _, i) => s + (qbd[i]?.damaged ?? 0), 0);
                          const issueCount   = totalMissing + totalDamaged;
                          if (!totalOk && !issueCount) return null;
                          return (
                            <div className="flex gap-1.5">
                              {totalOk > 0 && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: 'rgba(52,211,153,0.12)', color: '#34D399' }}>{totalOk} cases ok</span>}
                              {issueCount > 0 && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: 'rgba(239,68,68,0.12)', color: '#F87171' }}>{issueCount} case{issueCount !== 1 ? 's' : ''} flagged</span>}
                            </div>
                          );
                        }
                        const flaggedCount = Object.values(st).filter(v => v === 'missing' || v === 'oos' || v === 'damaged').length;
                        const okCount      = Object.values(st).filter(v => v === 'ok').length;
                        if (!okCount && !flaggedCount) return null;
                        return (
                          <div className="flex gap-1.5">
                            {okCount > 0 && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: 'rgba(52,211,153,0.12)', color: '#34D399' }}>{okCount}/{order.items.length} confirmed</span>}
                            {flaggedCount > 0 && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: 'rgba(239,68,68,0.12)', color: '#F87171' }}>{flaggedCount} flagged</span>}
                          </div>
                        );
                      })()}
                    </div>

                    <div className="border border-brand-cream-dark/50 rounded-xl bg-brand-cream/10 divide-y divide-brand-cream-dark/30 overflow-hidden">
                      {order.items.map((item, idx) => {
                        const itemStatus = order.itemStatuses?.[idx] ?? null;
                        const itemBd     = order.itemQtyBreakdown?.[idx];
                        const hasPartial = itemBd && (itemBd.missing > 0 || itemBd.damaged > 0) && itemBd.ok > 0;
                        const cfg        = !hasPartial && itemStatus ? ITEM_STATUS_CONFIG[itemStatus] : null;
                        const isEditing  = editingItem?.orderId === order.id && editingItem?.itemIdx === idx;

                        return (
                          <div
                            key={idx}
                            className="p-3 flex items-center gap-3 text-xs group"
                            style={hasPartial ? { background: 'rgba(245,158,11,0.06)' } : cfg ? { background: cfg.bg } : {}}
                          >
                            {/* Item info */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-bold text-brand-espresso truncate">{item.name}</p>
                                {hasPartial && itemBd ? (
                                  <>
                                    {itemBd.ok > 0 && (
                                      <span className="flex-shrink-0 text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none" style={{ background: 'rgba(52,211,153,0.12)', color: '#34D399', border: '1px solid rgba(52,211,153,0.25)' }}>
                                        {itemBd.ok} ok
                                      </span>
                                    )}
                                    {itemBd.missing > 0 && (
                                      <span className="flex-shrink-0 text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none" style={{ background: 'rgba(239,68,68,0.12)', color: '#F87171', border: '1px solid rgba(239,68,68,0.25)' }}>
                                        {itemBd.missing} not on truck
                                      </span>
                                    )}
                                    {itemBd.damaged > 0 && (
                                      <span className="flex-shrink-0 text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none" style={{ background: 'rgba(245,158,11,0.12)', color: '#FCD34D', border: '1px solid rgba(245,158,11,0.25)' }}>
                                        {itemBd.damaged} damaged
                                      </span>
                                    )}
                                  </>
                                ) : cfg ? (
                                  <span className="flex-shrink-0 text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none" style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
                                    {cfg.label}
                                  </span>
                                ) : null}
                              </div>
                              <p className="text-[10px] text-brand-sage font-mono mt-0.5">{item.packSize}</p>
                            </div>

                            {/* Qty / price — or inline editor */}
                            {isEditing ? (
                              <QtyEditor
                                value={item.quantity}
                                onSave={newQty => handleQtySave(order, idx, newQty)}
                                onCancel={() => setEditingItem(null)}
                              />
                            ) : (
                              <div className="text-right flex-shrink-0 mr-1 flex items-center gap-2">
                                <div>
                                  <p className="font-semibold text-brand-espresso">{item.quantity} cases</p>
                                  <p className="font-bold text-brand-forest mt-0.5">${(item.price * item.quantity).toFixed(2)}</p>
                                </div>
                                {/* Edit pencil — visible on hover when order is editable */}
                                {canEdit && (
                                  <button
                                    title="Edit quantity"
                                    onClick={() => setEditingItem({ orderId: order.id, itemIdx: idx })}
                                    className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded-lg flex items-center justify-center transition-all"
                                    style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)' }}
                                  >
                                    <Pencil size={9} style={{ color: '#818CF8' }} />
                                  </button>
                                )}
                              </div>
                            )}

                            {/* Status toggle buttons */}
                            {!isEditing && canEdit && (
                              <div className="flex gap-1 flex-shrink-0">
                                <button
                                  title="Mark as Received"
                                  onClick={() => updateItemStatus(order.id, idx, itemStatus === 'ok' ? null : 'ok')}
                                  className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
                                  style={{ background: itemStatus === 'ok' ? 'rgba(52,211,153,0.2)' : 'rgba(255,255,255,0.06)', border: `1px solid ${itemStatus === 'ok' ? 'rgba(52,211,153,0.4)' : 'rgba(255,255,255,0.1)'}` }}
                                >
                                  <Check size={11} style={{ color: itemStatus === 'ok' ? '#34D399' : 'rgba(148,163,184,0.4)' }} />
                                </button>
                                <button
                                  title="Mark as Out of Stock"
                                  onClick={() => updateItemStatus(order.id, idx, itemStatus === 'oos' ? null : 'oos')}
                                  className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
                                  style={{ background: itemStatus === 'oos' ? 'rgba(245,158,11,0.15)' : 'rgba(255,255,255,0.06)', border: `1px solid ${itemStatus === 'oos' ? 'rgba(245,158,11,0.35)' : 'rgba(255,255,255,0.1)'}` }}
                                >
                                  <Package size={11} style={{ color: itemStatus === 'oos' ? '#FCD34D' : 'rgba(148,163,184,0.4)' }} />
                                </button>
                                <button
                                  title="Mark as Not Received"
                                  onClick={() => updateItemStatus(order.id, idx, itemStatus === 'missing' ? null : 'missing')}
                                  className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
                                  style={{ background: itemStatus === 'missing' ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.06)', border: `1px solid ${itemStatus === 'missing' ? 'rgba(239,68,68,0.35)' : 'rgba(255,255,255,0.1)'}` }}
                                >
                                  <Ban size={11} style={{ color: itemStatus === 'missing' ? '#F87171' : 'rgba(148,163,184,0.4)' }} />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {canEdit && (
                      <div className="flex items-center gap-4 pt-0.5 flex-wrap">
                        <span className="text-[9px] font-medium" style={{ color: 'rgba(148,163,184,0.35)' }}>Tap to flag:</span>
                        <span className="text-[9px] flex items-center gap-1" style={{ color: 'rgba(148,163,184,0.4)' }}><Check size={9} style={{ color: '#34D399' }} /> Received</span>
                        <span className="text-[9px] flex items-center gap-1" style={{ color: 'rgba(148,163,184,0.4)' }}><Package size={9} style={{ color: '#FCD34D' }} /> Out of Stock</span>
                        <span className="text-[9px] flex items-center gap-1" style={{ color: 'rgba(148,163,184,0.4)' }}><Ban size={9} style={{ color: '#F87171' }} /> Not Received</span>
                        <span className="text-[9px] flex items-center gap-1" style={{ color: 'rgba(148,163,184,0.4)' }}><Pencil size={9} style={{ color: '#818CF8' }} /> Hover row to edit qty</span>
                      </div>
                    )}
                  </div>

                  {/* Fulfillment actions */}
                  <div className="space-y-3">
                    <h4 className="text-[11px] font-bold text-brand-sage font-heading uppercase tracking-wider">Fulfillment Actions</h4>

                    {action && (
                      <button
                        onClick={() => handleUpdateStatus(order.id, action.next)}
                        className="w-full py-2.5 rounded-xl text-white text-xs font-bold font-heading flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-[0.98]"
                        style={{ background: `linear-gradient(135deg,${action.color},${action.color}cc)`, boxShadow: `0 4px 12px ${action.color}40` }}
                      >
                        {React.createElement(
                          (STEPS.find(s => s.status === action.next)?.icon ?? CheckCircle) as React.ComponentType<{ size: number }>,
                          { size: 13 }
                        )}
                        {action.label}
                      </button>
                    )}

                    {canEdit && (
                      <button
                        onClick={() => handleUpdateStatus(order.id, 'cancelled')}
                        className="w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all hover:opacity-90"
                        style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#F87171' }}
                      >
                        <AlertTriangle size={12} /> Cancel Order
                      </button>
                    )}

                    {order.status === 'delivered' && (
                      <div className="p-3 rounded-xl flex items-center gap-2 text-xs font-medium" style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', color: '#34D399' }}>
                        <PackageCheck size={14} /> Order delivered &amp; complete.
                      </div>
                    )}
                    {order.status === 'cancelled' && (
                      <div className="p-3 rounded-xl flex items-center gap-2 text-xs font-medium" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#F87171' }}>
                        <AlertTriangle size={14} /> Order has been voided.
                      </div>
                    )}

                    <div className="p-3.5 bg-brand-cream border border-brand-cream-dark/50 rounded-xl text-xs space-y-1 text-brand-sage font-medium">
                      <p className="font-bold text-brand-espresso mb-1">Destined Terminal:</p>
                      <p>Austin, TX Depot</p>
                      <p>Net 14 Invoice Created</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Email preview modal */}
      <AnimatePresence>
        {emailModal && (
          <EmailPreviewModal
            data={emailModal}
            onClose={() => setEmailModal(null)}
            onSend={() => {
              // Apply the qty change only now — email confirmed
              updateOrderItemQuantity(
                emailModal.pendingOrderId,
                emailModal.pendingItemIdx,
                emailModal.newQty,
              );
              setEmailModal(null);
              onShowToast('Email Dispatched', `Customer notified at ${emailModal.buyerEmail}`);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
