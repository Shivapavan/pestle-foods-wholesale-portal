import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { usePortalState } from '../../lib/PortalStateContext';
import { Order, ItemFulfillmentStatus, ItemQtyBreakdown } from '../../types';
import {
  Truck, CheckCircle2, MapPin, Package,
  Check, X, AlertTriangle, FileText, Minus, Plus,
} from 'lucide-react';

interface Props {
  onShowToast: (title: string, desc: string) => void;
}

type Tab = 'active' | 'completed';

const ACTIVE_STATUSES = ['confirmed', 'processing', 'shipped'];

const STATUS_LABEL: Record<string, { label: string; color: string; bg: string }> = {
  confirmed:  { label: 'Confirmed',     color: '#3B82F6', bg: 'rgba(59,130,246,0.12)'  },
  processing: { label: 'Ready to Ship', color: '#8B5CF6', bg: 'rgba(139,92,246,0.12)'  },
  shipped:    { label: 'In Transit',    color: '#D97706', bg: 'rgba(245,158,11,0.12)'   },
  delivered:  { label: 'Delivered',     color: '#059669', bg: 'rgba(16,185,129,0.12)'   },
};

const C = {
  white:   '#ffffff',
  bg:      '#F0F2F7',
  card:    '#ffffff',
  border:  '#E4E7EF',
  text:    '#111827',
  subtext: '#6B7280',
  muted:   '#9CA3AF',
  divider: '#F3F4F6',
};

// ── Qty stepper row ──────────────────────────────────────────────────────────
const StepperRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  count: number;
  activeColor: string;
  activeBg: string;
  onIncrease: () => void;
  onDecrease: () => void;
  canIncrease: boolean;
}> = ({ icon, label, count, activeColor, activeBg, onIncrease, onDecrease, canIncrease }) => (
  <div style={{
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '8px 12px', borderRadius: 10,
    background: count > 0 ? activeBg : 'transparent',
    transition: 'background 0.15s',
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={{ color: count > 0 ? activeColor : C.muted, display: 'flex' }}>{icon}</span>
      <span style={{ fontSize: 13, fontWeight: 600, color: count > 0 ? activeColor : C.subtext }}>
        {label}
      </span>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
      <button
        onClick={onDecrease}
        disabled={count === 0}
        style={{
          width: 32, height: 32, borderRadius: '50%', border: 'none', cursor: count === 0 ? 'not-allowed' : 'pointer',
          background: count === 0 ? C.divider : activeColor,
          color: count === 0 ? C.muted : '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: count === 0 ? 0.4 : 1, transition: 'all 0.15s',
        }}
      >
        <Minus size={13} />
      </button>
      <span style={{
        width: 36, textAlign: 'center', fontSize: 16, fontWeight: 700,
        color: count > 0 ? activeColor : C.muted, fontVariantNumeric: 'tabular-nums',
      }}>
        {count}
      </span>
      <button
        onClick={onIncrease}
        disabled={!canIncrease}
        style={{
          width: 32, height: 32, borderRadius: '50%', border: 'none', cursor: canIncrease ? 'pointer' : 'not-allowed',
          background: canIncrease ? activeColor : C.divider,
          color: canIncrease ? '#fff' : C.muted,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: canIncrease ? 1 : 0.4, transition: 'all 0.15s',
        }}
      >
        <Plus size={13} />
      </button>
    </div>
  </div>
);

// ── Main Component ────────────────────────────────────────────────────────────
export const DriverPortalView: React.FC<Props> = ({ onShowToast }) => {
  const { orders, updateOrderStatus, updateItemStatus, saveItemQtyBreakdown, setDriverNote } = usePortalState();
  const [tab, setTab] = useState<Tab>('active');

  // Per-order state: qty breakdowns and delivery notes
  const [qtyBreakdowns, setQtyBreakdowns] = useState<Record<string, Record<number, ItemQtyBreakdown>>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  const activeOrders    = orders.filter(o => ACTIVE_STATUSES.includes(o.status));
  const completedOrders = orders.filter(o => o.status === 'delivered');

  // Initialize breakdown state whenever a shipped order appears for the first time
  useEffect(() => {
    setQtyBreakdowns(prev => {
      let changed = false;
      const next = { ...prev };
      orders
        .filter(o => o.status === 'shipped')
        .forEach(order => {
          if (!next[order.id]) {
            const init: Record<number, ItemQtyBreakdown> = {};
            order.items.forEach((item, i) => {
              init[i] = { ok: item.quantity, damaged: 0, missing: 0 };
            });
            next[order.id] = init;
            changed = true;
          }
        });
      return changed ? next : prev;
    });
  }, [orders]);

  // Adjust a missing/damaged count; ok is always total − missing − damaged
  const adjust = (orderId: string, itemIdx: number, field: 'missing' | 'damaged', delta: number) => {
    setQtyBreakdowns(prev => {
      const order = orders.find(o => o.id === orderId);
      if (!order) return prev;
      const total = order.items[itemIdx].quantity;
      const orderBd = { ...(prev[orderId] ?? {}) };
      const cur = orderBd[itemIdx] ?? { ok: total, damaged: 0, missing: 0 };
      const newVal = Math.max(0, cur[field] + delta);
      const other  = field === 'damaged' ? cur.missing : cur.damaged;
      if (newVal + other > total) return prev;       // cap at total
      orderBd[itemIdx] = { ...cur, [field]: newVal, ok: total - newVal - other };
      return { ...prev, [orderId]: orderBd };
    });
  };

  const handleStartDelivery = (orderId: string) => {
    updateOrderStatus(orderId, 'shipped');
    onShowToast('Delivery Started', 'Order is now in transit. Customer can track live.');
  };

  const handleConfirmDelivery = (order: Order) => {
    const orderBd = qtyBreakdowns[order.id] ?? {};
    order.items.forEach((item, i) => {
      const bd = orderBd[i] ?? { ok: item.quantity, damaged: 0, missing: 0 };
      const status: ItemFulfillmentStatus =
        bd.missing > 0 ? 'missing' :
        bd.damaged > 0 ? 'damaged' :
        'ok';
      updateItemStatus(order.id, i, status);
    });
    saveItemQtyBreakdown(order.id, orderBd);
    const note = notes[order.id]?.trim();
    if (note) setDriverNote(order.id, note);
    updateOrderStatus(order.id, 'delivered');
    onShowToast('Delivery Confirmed', `${order.businessName} — ${order.orderNumber}`);
  };

  const orderIssueCount = (order: Order) => {
    const bd = qtyBreakdowns[order.id] ?? {};
    return order.items.reduce((sum, _, i) => {
      const b = bd[i];
      return b ? sum + b.missing + b.damaged : sum;
    }, 0);
  };

  const displayOrders = tab === 'active' ? activeOrders : completedOrders;

  return (
    <div style={{ minHeight: '100vh', background: C.bg, fontFamily: 'system-ui, sans-serif' }}>

      {/* ── Driver header ── */}
      <div style={{ background: 'linear-gradient(135deg,#1E1B4B,#312E81)', padding: '32px 20px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(99,102,241,0.3)', border: '1px solid rgba(99,102,241,0.5)' }}>
            <Truck size={18} color="#A5B4FC" />
          </div>
          <div>
            <p style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(165,180,252,0.6)', margin: 0 }}>Pestle Dispatch</p>
            <p style={{ color: '#fff', fontWeight: 700, fontSize: 16, margin: 0 }}>Alex Martinez</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 20 }}>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 22, fontWeight: 700, color: '#fff', margin: 0 }}>{activeOrders.length}</p>
            <p style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(165,180,252,0.55)', margin: 0 }}>Active</p>
          </div>
          <div style={{ width: 1, background: 'rgba(255,255,255,0.1)' }} />
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 22, fontWeight: 700, color: '#fff', margin: 0 }}>{completedOrders.length}</p>
            <p style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(165,180,252,0.55)', margin: 0 }}>Delivered Today</p>
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{ display: 'flex', background: C.white, borderBottom: `1px solid ${C.border}` }}>
        {(['active', 'completed'] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              flex: 1, padding: '14px 0',
              fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase',
              border: 'none', borderBottom: `2px solid ${tab === t ? '#6366F1' : 'transparent'}`,
              color: tab === t ? '#6366F1' : C.muted,
              background: 'transparent', cursor: 'pointer', transition: 'all 0.15s',
            }}
          >
            {t === 'active' ? `Active (${activeOrders.length})` : `Completed (${completedOrders.length})`}
          </button>
        ))}
      </div>

      {/* ── Order list ── */}
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <AnimatePresence mode="popLayout">
          {displayOrders.map(order => {
            const st = STATUS_LABEL[order.status] ?? STATUS_LABEL.delivered;
            const isShipped   = order.status === 'shipped';
            const isDelivered = order.status === 'delivered';
            const isEarly     = order.status === 'confirmed' || order.status === 'processing';
            const issues      = isShipped ? orderIssueCount(order) : 0;
            const orderBd     = qtyBreakdowns[order.id] ?? {};

            return (
              <motion.div
                key={order.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                style={{ background: C.card, borderRadius: 16, overflow: 'hidden', border: `1px solid ${C.border}`, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}
              >
                {/* Card header */}
                <div style={{ padding: '16px 16px 12px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, fontSize: 14, color: C.text }}>{order.businessName}</span>
                      <span style={{ fontSize: 9, fontWeight: 700, padding: '2px 8px', borderRadius: 20, color: st.color, background: st.bg }}>
                        {st.label}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                      <MapPin size={10} color={C.muted} />
                      <span style={{ fontSize: 11, color: C.subtext, fontWeight: 500 }}>304 Pecan St, Austin TX 78701</span>
                    </div>
                    <p style={{ fontSize: 10, color: C.muted, fontFamily: 'monospace', marginTop: 2 }}>{order.orderNumber}</p>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 12 }}>
                    <p style={{ fontWeight: 700, fontSize: 16, color: C.text, margin: 0 }}>${order.total.toFixed(2)}</p>
                    <p style={{ fontSize: 10, color: C.muted, margin: 0 }}>{order.items.length} items</p>
                  </div>
                </div>

                {/* ── IN TRANSIT: inline qty breakdown controls ── */}
                {isShipped && (
                  <div style={{ padding: '0 16px 8px', borderTop: `1px solid ${C.divider}` }}>
                    <p style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: C.muted, margin: '12px 0 8px' }}>
                      Packing list — mark delivery status
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {order.items.map((item, i) => {
                        const bd = orderBd[i] ?? { ok: item.quantity, damaged: 0, missing: 0 };
                        const issuesOnItem = bd.missing + bd.damaged;
                        const remainingCapacity = item.quantity - bd.missing - bd.damaged;

                        return (
                          <div
                            key={i}
                            style={{
                              borderRadius: 14, overflow: 'hidden',
                              border: `1.5px solid ${issuesOnItem > 0 ? 'rgba(245,158,11,0.3)' : 'rgba(16,185,129,0.2)'}`,
                              background: issuesOnItem > 0 ? 'rgba(254,252,232,0.6)' : 'rgba(240,253,244,0.6)',
                            }}
                          >
                            {/* Item name row */}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px 6px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Package size={12} color={issuesOnItem > 0 ? '#D97706' : '#059669'} />
                                <span style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{item.name}</span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                {issuesOnItem > 0 && (
                                  <span style={{ fontSize: 11, fontWeight: 700, color: '#D97706' }}>
                                    {bd.ok} of {item.quantity} ok
                                  </span>
                                )}
                                <span style={{ fontSize: 11, color: C.muted, fontWeight: 500 }}>{item.quantity} total</span>
                              </div>
                            </div>

                            {/* ✓ Delivered (read-only, auto-computed) */}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 14px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Check size={14} color="#059669" />
                                <span style={{ fontSize: 13, fontWeight: 600, color: '#059669' }}>Delivered ok</span>
                              </div>
                              <span style={{ fontSize: 16, fontWeight: 800, color: '#059669', fontVariantNumeric: 'tabular-nums', minWidth: 28, textAlign: 'center' }}>
                                {bd.ok}
                              </span>
                            </div>

                            {/* Divider */}
                            <div style={{ height: 1, background: C.divider, margin: '2px 14px' }} />

                            {/* ✗ Not on truck */}
                            <StepperRow
                              icon={<X size={14} />}
                              label="Not on truck"
                              count={bd.missing}
                              activeColor="#DC2626"
                              activeBg="rgba(239,68,68,0.07)"
                              onIncrease={() => adjust(order.id, i, 'missing', 1)}
                              onDecrease={() => adjust(order.id, i, 'missing', -1)}
                              canIncrease={remainingCapacity > 0}
                            />

                            {/* ⚠ Damaged */}
                            <StepperRow
                              icon={<AlertTriangle size={14} />}
                              label="Damaged"
                              count={bd.damaged}
                              activeColor="#D97706"
                              activeBg="rgba(245,158,11,0.07)"
                              onIncrease={() => adjust(order.id, i, 'damaged', 1)}
                              onDecrease={() => adjust(order.id, i, 'damaged', -1)}
                              canIncrease={remainingCapacity > 0}
                            />
                          </div>
                        );
                      })}
                    </div>

                    {/* Issue summary banner */}
                    {issues > 0 && (
                      <div style={{ marginTop: 10, padding: '10px 14px', borderRadius: 12, background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                        <AlertTriangle size={13} color="#D97706" style={{ flexShrink: 0, marginTop: 1 }} />
                        <p style={{ fontSize: 12, fontWeight: 500, color: '#92400E', margin: 0 }}>
                          {(() => {
                            const totalMissing = order.items.reduce((s, _, i) => s + (orderBd[i]?.missing ?? 0), 0);
                            const totalDamaged = order.items.reduce((s, _, i) => s + (orderBd[i]?.damaged ?? 0), 0);
                            const parts = [];
                            if (totalMissing > 0) parts.push(`${totalMissing} case${totalMissing > 1 ? 's' : ''} not on truck`);
                            if (totalDamaged > 0) parts.push(`${totalDamaged} damaged case${totalDamaged > 1 ? 's' : ''}`);
                            return parts.join(' · ') + '. Admin and customer will be notified.';
                          })()}
                        </p>
                      </div>
                    )}

                    {/* Delivery note */}
                    <div style={{ marginTop: 10 }}>
                      <p style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: C.muted, margin: '0 0 6px' }}>
                        Delivery note (optional)
                      </p>
                      <textarea
                        value={notes[order.id] ?? ''}
                        onChange={e => setNotes(prev => ({ ...prev, [order.id]: e.target.value }))}
                        placeholder="e.g. Left with kitchen staff, backdoor entry, damage was pre-existing…"
                        rows={2}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: 10, fontSize: 13, color: '#111827', background: '#F8FAFC', border: `1.5px solid ${C.border}`, resize: 'none', outline: 'none', lineHeight: 1.5, boxSizing: 'border-box', fontFamily: 'inherit' }}
                      />
                    </div>

                    {/* Confirm button */}
                    <button
                      onClick={() => handleConfirmDelivery(order)}
                      style={{
                        marginTop: 10, width: '100%', padding: '14px 0', borderRadius: 14, fontSize: 14, fontWeight: 700,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                        border: 'none', cursor: 'pointer', color: '#fff',
                        background: issues > 0
                          ? 'linear-gradient(135deg,#D97706,#F59E0B)'
                          : 'linear-gradient(135deg,#059669,#10B981)',
                        boxShadow: issues > 0
                          ? '0 4px 16px rgba(245,158,11,0.35)'
                          : '0 4px 16px rgba(16,185,129,0.35)',
                      }}
                    >
                      <CheckCircle2 size={16} />
                      {issues > 0 ? `Confirm delivery — ${issues} issue${issues > 1 ? 's' : ''}` : 'Confirm full delivery'}
                    </button>
                  </div>
                )}

                {/* ── EARLY (confirmed / processing): simple items list + start button ── */}
                {isEarly && (
                  <>
                    <div style={{ padding: '0 16px 12px', borderTop: `1px solid ${C.divider}` }}>
                      <p style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: C.muted, margin: '10px 0 6px' }}>Packing List</p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {order.items.map((item, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <Package size={10} color={C.border} />
                              <span style={{ color: C.text, fontWeight: 500 }}>{item.name}</span>
                            </div>
                            <span style={{ color: C.subtext }}>{item.quantity} cases</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div style={{ padding: '4px 16px 16px' }}>
                      <button
                        onClick={() => handleStartDelivery(order.id)}
                        style={{ width: '100%', padding: '12px 0', borderRadius: 12, fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg,#4F46E5,#6366F1)', color: '#fff', boxShadow: '0 4px 14px rgba(79,70,229,0.3)' }}
                      >
                        <Truck size={15} />
                        Start Delivery
                      </button>
                    </div>
                  </>
                )}

                {/* ── DELIVERED: summary view ── */}
                {isDelivered && (
                  <div style={{ padding: '0 16px 12px', borderTop: `1px solid ${C.divider}` }}>
                    <p style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: C.muted, margin: '10px 0 6px' }}>Packing List</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {order.items.map((item, i) => {
                        const savedBd = order.itemQtyBreakdown?.[i];
                        const flag    = order.itemStatuses?.[i];
                        return (
                          <div key={i}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                                <Package size={10} color={C.border} />
                                <span style={{ color: C.text, fontWeight: 500 }}>{item.name}</span>
                                {flag === 'missing' && (
                                  <span style={{ fontSize: 9, fontWeight: 700, padding: '1px 6px', borderRadius: 20, color: '#DC2626', background: 'rgba(239,68,68,0.1)' }}>not on truck</span>
                                )}
                                {flag === 'damaged' && (
                                  <span style={{ fontSize: 9, fontWeight: 700, padding: '1px 6px', borderRadius: 20, color: '#D97706', background: 'rgba(245,158,11,0.1)' }}>damaged</span>
                                )}
                                {flag === 'ok' && (
                                  <span style={{ fontSize: 9, fontWeight: 700, padding: '1px 6px', borderRadius: 20, color: '#059669', background: 'rgba(16,185,129,0.1)' }}>✓</span>
                                )}
                              </div>
                              <span style={{ color: C.subtext, flexShrink: 0, marginLeft: 8 }}>{item.quantity} cases</span>
                            </div>
                            {/* Qty breakdown detail */}
                            {savedBd && (savedBd.missing > 0 || savedBd.damaged > 0) && (
                              <div style={{ display: 'flex', gap: 8, marginLeft: 20, marginTop: 3 }}>
                                {savedBd.ok > 0 && (
                                  <span style={{ fontSize: 10, color: '#059669', fontWeight: 600 }}>✓ {savedBd.ok} ok</span>
                                )}
                                {savedBd.missing > 0 && (
                                  <span style={{ fontSize: 10, color: '#DC2626', fontWeight: 600 }}>✗ {savedBd.missing} not on truck</span>
                                )}
                                {savedBd.damaged > 0 && (
                                  <span style={{ fontSize: 10, color: '#D97706', fontWeight: 600 }}>⚠ {savedBd.damaged} damaged</span>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {order.driverNote && (
                      <div style={{ marginTop: 10, padding: '8px 12px', borderRadius: 10, background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.2)', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                        <FileText size={11} color="#059669" style={{ flexShrink: 0, marginTop: 1 }} />
                        <span style={{ fontSize: 11, color: '#065F46' }}>{order.driverNote}</span>
                      </div>
                    )}

                    {order.deliveredAt && (
                      <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <CheckCircle2 size={13} color="#059669" />
                        <span style={{ fontSize: 11, fontWeight: 600, color: '#059669' }}>
                          Delivered at {new Date(order.deliveredAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {displayOrders.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <CheckCircle2 size={36} color={C.border} style={{ margin: '0 auto 12px' }} />
            <p style={{ fontSize: 13, fontWeight: 600, color: C.muted }}>
              {tab === 'active' ? 'No active deliveries' : 'No completed deliveries yet'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
