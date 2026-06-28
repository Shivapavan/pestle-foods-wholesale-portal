import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { usePortalState } from '../../lib/PortalStateContext';
import { ItemFulfillmentStatus } from '../../types';
import { DeliveryTracker } from './DeliveryTracker';
import {
  ClipboardList, ChevronDown, ChevronUp, MapPin, Truck,
  Check, Package, Ban, PackageCheck, AlertTriangle, X,
} from 'lucide-react';

const STEPS = [
  'Order Received',
  'Started Processing',
  'Loaded on Truck',
  'Shipped',
  'Delivered',
];

const STATUS_IDX: Record<string, number> = {
  pending: 0, confirmed: 1, processing: 2, shipped: 3, delivered: 4,
};

const STATUS_COLORS: Record<string, string> = {
  pending:    'bg-amber-50 text-amber-700 border-amber-200',
  confirmed:  'bg-blue-50 text-blue-700 border-blue-200',
  processing: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  shipped:    'bg-purple-50 text-purple-700 border-purple-200',
  delivered:  'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled:  'bg-red-50 text-red-700 border-red-200',
};

type FlagConfig = {
  label: string;
  color: string;
  bg: string;
  border: string;
  Icon: React.ComponentType<{ size: number; color?: string }>;
};

const ITEM_FLAG: Record<ItemFulfillmentStatus, FlagConfig> = {
  ok:      { label: 'Delivered',     color: '#059669', bg: 'rgba(16,185,129,0.06)',  border: 'rgba(16,185,129,0.18)',  Icon: Check        },
  oos:     { label: 'Out of Stock',  color: '#D97706', bg: 'rgba(245,158,11,0.07)', border: 'rgba(245,158,11,0.2)',   Icon: Package      },
  missing: { label: 'Not on Truck',  color: '#DC2626', bg: 'rgba(239,68,68,0.06)',  border: 'rgba(239,68,68,0.18)',   Icon: Ban          },
  damaged: { label: 'Damaged',       color: '#EA580C', bg: 'rgba(249,115,22,0.06)', border: 'rgba(249,115,22,0.18)',  Icon: AlertTriangle },
};

export const OrdersView: React.FC = () => {
  const { orders } = usePortalState();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'shipped' | 'delivered'>('all');

  const filteredOrders = orders.filter(o =>
    statusFilter === 'all' || o.status === statusFilter
  );

  const filterTabs: Array<{ key: 'all' | 'pending' | 'shipped' | 'delivered'; label: string }> = [
    { key: 'all',       label: 'All Orders' },
    { key: 'pending',   label: 'Pending'    },
    { key: 'shipped',   label: 'Shipped'    },
    { key: 'delivered', label: 'Delivered'  },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-heading font-bold text-2xl sm:text-3xl text-brand-espresso tracking-tight">
          Wholesale Orders
        </h1>
        <p className="text-sm text-brand-sage mt-1 font-medium">
          Track logistics status, packing manifests, and historic orders
        </p>
      </div>

      {/* Filter tabs */}
      <div className="flex border-b border-brand-cream-dark gap-0">
        {filterTabs.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setStatusFilter(key)}
            className={`px-5 py-3 text-xs font-bold font-heading tracking-wide border-b-2 -mb-px transition-all ${
              statusFilter === key
                ? 'border-brand-amber text-brand-amber'
                : 'border-transparent text-brand-sage hover:text-brand-espresso hover:border-brand-cream-dark'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-brand-cream-dark/60 soft-shadow">
          <ClipboardList size={40} className="mx-auto mb-4 text-brand-sage/25" />
          <h3 className="font-heading font-bold text-base text-brand-espresso">No Orders Found</h3>
          <p className="text-sm text-brand-sage mt-1 max-w-sm mx-auto">
            No wholesale orders under the "{statusFilter}" status.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const isExpanded  = expandedId === order.id;
            const currentStep = STATUS_IDX[order.status] ?? 0;
            const isDelivered = order.status === 'delivered';
            const isCancelled = order.status === 'cancelled';
            const itemStatuses = order.itemStatuses ?? {};

            const flagged   = Object.values(itemStatuses);
            const okCount   = flagged.filter(s => s === 'ok').length;
            const oosCount  = flagged.filter(s => s === 'oos').length;
            const missCount = flagged.filter(s => s === 'missing').length;
            const dmgCount  = flagged.filter(s => s === 'damaged').length;
            const hasFlags  = flagged.length > 0;
            const hasIssues = isDelivered && (oosCount > 0 || missCount > 0 || dmgCount > 0);
            const allClean  = isDelivered && hasFlags && !hasIssues;

            // Case-level totals from driver's per-item qty breakdown (more accurate)
            const qbd = order.itemQtyBreakdown ?? {};
            const hasBd = Object.keys(qbd).length > 0;
            const totalOkCases      = order.items.reduce((s, _, i) => s + (qbd[i]?.ok      ?? 0), 0);
            const totalMissingCases = order.items.reduce((s, _, i) => s + (qbd[i]?.missing ?? 0), 0);
            const totalDamagedCases = order.items.reduce((s, _, i) => s + (qbd[i]?.damaged ?? 0), 0);

            return (
              <div
                key={order.id}
                className="bg-white rounded-xl border overflow-hidden soft-shadow"
                style={{ borderColor: hasIssues ? 'rgba(245,158,11,0.4)' : undefined }}
              >
                {/* Summary row */}
                <div
                  onClick={() => setExpandedId(isExpanded ? null : order.id)}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 cursor-pointer hover:bg-brand-cream/20 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-brand-cream border border-brand-cream-dark flex items-center justify-center flex-shrink-0">
                      <ClipboardList size={18} className="text-brand-sage" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-heading font-bold text-sm text-brand-espresso">{order.orderNumber}</span>
                        <span className="text-[11px] text-brand-sage font-mono">
                          {new Date(order.createdDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                        {allClean && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1 border" style={{ background: 'rgba(16,185,129,0.07)', color: '#059669', borderColor: 'rgba(16,185,129,0.2)' }}>
                            <Check size={8} /> All items received
                          </span>
                        )}
                        {hasIssues && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1 border" style={{ background: 'rgba(245,158,11,0.08)', color: '#D97706', borderColor: 'rgba(245,158,11,0.25)' }}>
                            <AlertTriangle size={8} />
                            {hasBd
                              ? `${totalMissingCases + totalDamagedCases} case${totalMissingCases + totalDamagedCases !== 1 ? 's' : ''} with issues`
                              : `${oosCount + missCount + dmgCount} item${oosCount + missCount + dmgCount !== 1 ? 's' : ''} not fulfilled`
                            }
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-brand-sage font-medium mt-0.5">
                        {order.items.reduce((s, i) => s + i.quantity, 0)} cases ·{' '}
                        {order.items.map(i => i.name).slice(0, 2).join(', ')}
                        {order.items.length > 2 ? ` +${order.items.length - 2} more` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-0 pt-3 sm:pt-0 border-brand-cream-dark/50">
                    <div className="text-right">
                      <p className="text-[10px] text-brand-sage font-mono uppercase font-semibold leading-none">Total</p>
                      <p className="font-bold text-brand-forest text-base font-heading mt-0.5">${order.total.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border capitalize ${STATUS_COLORS[order.status] ?? 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                        {order.status}
                      </span>
                      {isExpanded
                        ? <ChevronUp size={15} className="text-brand-sage/60" />
                        : <ChevronDown size={15} className="text-brand-sage/60" />}
                    </div>
                  </div>
                </div>

                {/* Expanded panel */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      key="panel"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1, transition: { height: { type: 'spring', stiffness: 300, damping: 30 }, opacity: { duration: 0.2 } } }}
                      exit={{ height: 0, opacity: 0, transition: { height: { duration: 0.2 }, opacity: { duration: 0.12 } } }}
                      className="overflow-hidden border-t border-brand-cream-dark/50"
                    >
                      <div className="px-6 pb-6 pt-5 bg-brand-cream/10 space-y-6">

                        {/* Delivery receipt banner */}
                        {isDelivered && hasFlags && (
                          <div
                            className="rounded-xl p-4 flex items-start gap-3"
                            style={
                              hasIssues
                                ? { background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.25)' }
                                : { background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)' }
                            }
                          >
                            {hasIssues
                              ? <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" style={{ color: '#D97706' }} />
                              : <PackageCheck  size={16} className="flex-shrink-0 mt-0.5" style={{ color: '#059669' }} />
                            }
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold" style={{ color: hasIssues ? '#D97706' : '#059669' }}>
                                {hasIssues ? 'Delivery completed with issues' : 'Order fully delivered'}
                              </p>
                              <div className="flex flex-wrap gap-4 mt-2">
                                {hasBd ? (
                                  <>
                                    {totalOkCases > 0 && (
                                      <span className="text-[11px] font-semibold flex items-center gap-1.5" style={{ color: '#059669' }}>
                                        <Check size={11} /> {totalOkCases} case{totalOkCases !== 1 ? 's' : ''} delivered
                                      </span>
                                    )}
                                    {totalMissingCases > 0 && (
                                      <span className="text-[11px] font-semibold flex items-center gap-1.5" style={{ color: '#DC2626' }}>
                                        <Ban size={11} /> {totalMissingCases} not on truck
                                      </span>
                                    )}
                                    {totalDamagedCases > 0 && (
                                      <span className="text-[11px] font-semibold flex items-center gap-1.5" style={{ color: '#D97706' }}>
                                        <AlertTriangle size={11} /> {totalDamagedCases} damaged
                                      </span>
                                    )}
                                  </>
                                ) : (
                                  <>
                                    {okCount > 0 && (
                                      <span className="text-[11px] font-semibold flex items-center gap-1.5" style={{ color: '#059669' }}>
                                        <Check size={11} /> {okCount} item{okCount > 1 ? 's' : ''} received
                                      </span>
                                    )}
                                    {oosCount > 0 && (
                                      <span className="text-[11px] font-semibold flex items-center gap-1.5" style={{ color: '#D97706' }}>
                                        <Package size={11} /> {oosCount} out of stock
                                      </span>
                                    )}
                                    {missCount > 0 && (
                                      <span className="text-[11px] font-semibold flex items-center gap-1.5" style={{ color: '#DC2626' }}>
                                        <Ban size={11} /> {missCount} not received
                                      </span>
                                    )}
                                    {dmgCount > 0 && (
                                      <span className="text-[11px] font-semibold flex items-center gap-1.5" style={{ color: '#D97706' }}>
                                        <AlertTriangle size={11} /> {dmgCount} damaged
                                      </span>
                                    )}
                                  </>
                                )}
                              </div>
                              {hasIssues && (
                                <p className="text-[10px] text-brand-sage mt-2">
                                  Contact{' '}
                                  <a href="mailto:orders@pestlefoods.com" className="underline text-brand-amber">
                                    orders@pestlefoods.com
                                  </a>{' '}
                                  to resolve unfulfilled items or request credit.
                                </p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Delivery tracker (shipped / delivered) */}
                        {(order.status === 'shipped' || isDelivered) && (
                          <DeliveryTracker order={order} />
                        )}

                        {/* Stepper for earlier statuses */}
                        {!isCancelled && order.status !== 'shipped' && !isDelivered && (
                          <div>
                            <h4 className="text-[10px] font-bold text-brand-espresso font-heading uppercase tracking-widest mb-5">
                              Fulfillment Progress
                            </h4>
                            <div className="relative flex items-start justify-between">
                              <div
                                className="absolute top-[15px] left-[8%] right-[8%] h-[2px] rounded-full"
                                style={{ background: 'rgba(100,116,139,0.12)' }}
                              />
                              <motion.div
                                className="absolute top-[15px] left-[8%] h-[2px] rounded-full"
                                style={{ background: 'linear-gradient(90deg, #4F46E5, #818CF8)' }}
                                initial={false}
                                animate={{ width: `${(currentStep / (STEPS.length - 1)) * 84}%` }}
                                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number,number,number,number] }}
                              />
                              {STEPS.map((label, idx) => {
                                const isDone   = idx < currentStep;
                                const isActive = idx === currentStep;
                                return (
                                  <div key={label} className="flex flex-col items-center gap-2 z-10" style={{ width: '20%' }}>
                                    <div
                                      className="w-[30px] h-[30px] rounded-full flex items-center justify-center"
                                      style={{
                                        background: isDone ? 'linear-gradient(135deg,#4F46E5,#059669)' : isActive ? 'rgba(99,102,241,0.1)' : '#fff',
                                        border: isDone ? 'none' : isActive ? '2px solid #6366F1' : '2px solid rgba(100,116,139,0.25)',
                                        boxShadow: isActive ? '0 0 0 4px rgba(99,102,241,0.1)' : isDone ? '0 2px 6px rgba(79,70,229,0.18)' : 'none',
                                      }}
                                    >
                                      {isDone
                                        ? <Check size={12} color="#fff" />
                                        : <div className="w-2 h-2 rounded-full" style={{ background: isActive ? '#6366F1' : 'rgba(100,116,139,0.3)' }} />
                                      }
                                    </div>
                                    <span className="text-center leading-tight font-semibold" style={{ fontSize: '9px', maxWidth: 64, color: isDone ? '#4F46E5' : isActive ? '#374151' : 'rgba(100,116,139,0.45)' }}>
                                      {label}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {isCancelled && (
                          <div className="flex items-center gap-2 p-3 rounded-xl text-xs font-semibold" style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', color: '#DC2626' }}>
                            <X size={14} /> This order was cancelled.
                          </div>
                        )}

                        {/* Manifest + delivery details */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 border-t border-brand-cream-dark/40">

                          {/* Packing manifest */}
                          <div className="md:col-span-2">
                            <h4 className="text-[10px] font-bold text-brand-espresso font-heading uppercase tracking-widest mb-2.5">
                              Packing Manifest
                            </h4>
                            <div className="border border-brand-cream-dark/60 rounded-xl bg-white overflow-hidden divide-y divide-brand-cream-dark/40">
                              {order.items.map((item, idx) => {
                                const flag     = itemStatuses[idx] as ItemFulfillmentStatus | undefined;
                                const itemBd   = qbd[idx];
                                // Partial: some cases ok, some missing/damaged — don't paint the whole row a single status colour
                                const hasPartial = itemBd && (itemBd.missing > 0 || itemBd.damaged > 0) && itemBd.ok > 0;
                                const cfg      = !hasPartial && flag ? ITEM_FLAG[flag] : null;
                                const FlagIcon = cfg?.Icon;
                                const fullyMissing = !hasPartial && (flag === 'oos' || flag === 'missing');
                                const chargeableQty = itemBd ? itemBd.ok : item.quantity;
                                return (
                                  <div
                                    key={idx}
                                    className="px-4 py-3 flex items-center justify-between text-xs"
                                    style={hasPartial ? { background: 'rgba(245,158,11,0.04)' } : cfg ? { background: cfg.bg } : {}}
                                  >
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <p className="font-bold text-brand-espresso truncate">{item.name}</p>
                                        {hasPartial && itemBd ? (
                                          <>
                                            {itemBd.ok > 0 && (
                                              <span className="flex-shrink-0 flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none border" style={{ color: '#059669', background: 'rgba(16,185,129,0.08)', borderColor: 'rgba(16,185,129,0.2)' }}>
                                                <Check size={8} /> {itemBd.ok} ok
                                              </span>
                                            )}
                                            {itemBd.missing > 0 && (
                                              <span className="flex-shrink-0 flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none border" style={{ color: '#DC2626', background: 'rgba(220,38,38,0.07)', borderColor: 'rgba(220,38,38,0.2)' }}>
                                                <Ban size={8} /> {itemBd.missing} not on truck
                                              </span>
                                            )}
                                            {itemBd.damaged > 0 && (
                                              <span className="flex-shrink-0 flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none border" style={{ color: '#D97706', background: 'rgba(245,158,11,0.08)', borderColor: 'rgba(245,158,11,0.25)' }}>
                                                <AlertTriangle size={8} /> {itemBd.damaged} damaged
                                              </span>
                                            )}
                                          </>
                                        ) : cfg && FlagIcon ? (
                                          <span
                                            className="flex-shrink-0 flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none border"
                                            style={{ color: cfg.color, background: cfg.bg, borderColor: cfg.border }}
                                          >
                                            <FlagIcon size={8} />
                                            {cfg.label}
                                          </span>
                                        ) : null}
                                      </div>
                                      <p className="text-[10px] text-brand-sage mt-0.5">{item.packSize} · ${item.price.toFixed(2)}/case</p>
                                    </div>
                                    <div className="text-right flex-shrink-0 ml-4">
                                      <p className="font-semibold text-brand-espresso">{item.quantity} cases</p>
                                      <p
                                        className="font-bold font-heading mt-0.5"
                                        style={{
                                          color: hasPartial ? '#059669' : cfg ? cfg.color : '#059669',
                                          opacity: fullyMissing ? 0.45 : 1,
                                        }}
                                      >
                                        ${(item.price * chargeableQty).toFixed(2)}
                                      </p>
                                      {hasPartial && itemBd && itemBd.ok < item.quantity && (
                                        <p className="text-[9px] text-brand-sage/40 line-through">${(item.price * item.quantity).toFixed(2)}</p>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {hasFlags && (
                              <div className="flex items-center gap-3 mt-2 flex-wrap">
                                <span className="text-[9px] text-brand-sage/50">Status key:</span>
                                {(Object.entries(ITEM_FLAG) as [ItemFulfillmentStatus, FlagConfig][]).map(([key, { label, color, Icon }]) => (
                                  <span key={key} className="text-[9px] flex items-center gap-1 text-brand-sage/60">
                                    <Icon size={9} color={color} /> {label}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Delivery sidebar */}
                          <div className="space-y-4">
                            <div>
                              <h4 className="text-[10px] font-bold text-brand-espresso font-heading uppercase tracking-widest mb-2 flex items-center gap-1">
                                <MapPin size={11} className="text-brand-sage" /> Delivery Destination
                              </h4>
                              <div className="p-3.5 rounded-xl border border-brand-cream-dark/60 bg-white text-xs text-brand-sage leading-relaxed font-medium">
                                <strong className="text-brand-espresso">The Pecan Street Bistro</strong><br />
                                304 Pecan St, Austin, TX 78701<br />
                                Attn: Sanjay Kumar
                              </div>
                            </div>
                            <div>
                              <h4 className="text-[10px] font-bold text-brand-espresso font-heading uppercase tracking-widest mb-2 flex items-center gap-1">
                                <Truck size={11} className="text-brand-sage" /> Logistics Terms
                              </h4>
                              <div className="p-3.5 rounded-xl border border-brand-cream-dark/60 bg-white text-xs text-brand-sage leading-relaxed font-medium">
                                <strong className="text-brand-espresso">Pestle Dispatch Service</strong><br />
                                Net 14 settlement terms. Free delivery, no cash on arrival.
                              </div>
                            </div>
                          </div>

                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
