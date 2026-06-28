import React, { useState, useEffect } from 'react';
import { Order } from '../../types';
import { Truck, Check } from 'lucide-react';

interface Props {
  order: Order;
}

const MILESTONES = [
  { label: 'Order Received',               location: 'Pestle Foods HQ, Austin TX',          hours: 0  },
  { label: 'Processing at Warehouse',       location: 'Pestle Distribution Center',           hours: 3  },
  { label: 'Packed & Ready for Dispatch',   location: 'Pestle Distribution Center, Austin',   hours: 8  },
  { label: 'Departed — In Transit',         location: 'Austin, TX',                           hours: 10 },
  { label: 'Out for Delivery',              location: 'Near 304 Pecan St, Austin TX',          hours: 22 },
  { label: 'Delivered',                     location: 'The Pecan Street Bistro, Austin TX',    hours: 24 },
];

const REQUIRED: Record<number, string[]> = {
  0: ['pending','confirmed','processing','shipped','delivered'],
  1: ['confirmed','processing','shipped','delivered'],
  2: ['processing','shipped','delivered'],
  3: ['shipped','delivered'],
  4: ['delivered'],
  5: ['delivered'],
};

const STATIC_PROGRESS: Record<string, number> = {
  pending: 0.04, confirmed: 0.18, processing: 0.35, shipped: 0.65, delivered: 1,
};

// How long the "live" delivery simulation takes once shippedAt is stamped
const DEMO_DELIVERY_MS = 10 * 60 * 1000; // 10 minutes → reaches 95%

function addHours(iso: string, h: number) {
  const d = new Date(iso);
  d.setHours(d.getHours() + h);
  return d;
}

function fmt(d: Date) {
  return d.toLocaleString('en-US', {
    month: 'short', day: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  });
}

export const DeliveryTracker: React.FC<Props> = ({ order }) => {
  const isDelivered = order.status === 'delivered';

  // Live clock — ticks every 3 s while the truck is moving
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!order.shippedAt || isDelivered) return;
    const id = setInterval(() => setNow(Date.now()), 3000);
    return () => clearInterval(id);
  }, [order.shippedAt, isDelivered]);

  // If shippedAt is present, interpolate progress from elapsed time
  const progress = isDelivered
    ? 1
    : order.shippedAt
    ? Math.min((now - new Date(order.shippedAt).getTime()) / DEMO_DELIVERY_MS, 0.95)
    : STATIC_PROGRESS[order.status] ?? 0;

  const isLive  = !!order.shippedAt && !isDelivered;
  const etaDate = order.shippedAt
    ? new Date(new Date(order.shippedAt).getTime() + DEMO_DELIVERY_MS)
    : addHours(order.createdDate, 24);

  // Quadratic bezier: P0 → P1 (control) → P2
  const P0 = { x: 52,  y: 44 };
  const P1 = { x: 200, y: 12 };
  const P2 = { x: 348, y: 44 };
  const t  = Math.min(progress, 0.98); // cap so truck doesn't overlap destination
  const tx = (1-t)*(1-t)*P0.x + 2*(1-t)*t*P1.x + t*t*P2.x;
  const ty = (1-t)*(1-t)*P0.y + 2*(1-t)*t*P1.y + t*t*P2.y;

  const gradId = `route-grad-${order.id}`;

  return (
    <div className="rounded-xl border border-brand-cream-dark/60 bg-white overflow-hidden">

      {/* ── Header ── */}
      <div
        className="px-5 py-4 flex items-center justify-between border-b border-brand-cream-dark/40"
        style={{ background: 'linear-gradient(135deg,rgba(79,70,229,0.04),rgba(16,185,129,0.04))' }}
      >
        <div>
          <p className="text-[9px] font-bold uppercase tracking-widest font-heading text-brand-sage/50">
            {isDelivered ? 'Delivery Status' : 'Estimated Delivery'}
          </p>
          <p className="font-heading font-bold text-sm text-brand-espresso mt-0.5">
            {isDelivered
              ? 'Delivered ✓'
              : etaDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </p>
          {!isDelivered && (
            <p className="text-[10px] text-brand-sage mt-0.5">Between 9:00 AM – 5:00 PM</p>
          )}
        </div>
        <div className="text-right">
          <p className="text-[9px] font-bold uppercase tracking-widest font-heading text-brand-sage/50">Delivering To</p>
          <p className="text-xs font-bold text-brand-espresso mt-0.5">Pecan Street Bistro</p>
          <p className="text-[10px] text-brand-sage">304 Pecan St, Austin TX</p>
        </div>
      </div>

      {/* ── Route map ── */}
      <div className="px-6 pt-5 pb-3" style={{ background: 'rgba(248,250,252,0.7)' }}>
        <svg viewBox="0 0 400 88" className="w-full" style={{ height: 88 }}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%"   stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>

          {/* Background dotted track */}
          <path
            d={`M${P0.x},${P0.y} Q${P1.x},${P1.y} ${P2.x},${P2.y}`}
            fill="none" stroke="rgba(100,116,139,0.13)" strokeWidth="3"
            strokeDasharray="6,5" strokeLinecap="round"
          />

          {/* Completed portion */}
          {progress > 0 && (
            <path
              d={`M${P0.x},${P0.y} Q${P1.x},${P1.y} ${P2.x},${P2.y}`}
              fill="none" stroke={`url(#${gradId})`} strokeWidth="3"
              strokeLinecap="round"
              pathLength="1" strokeDasharray={`${progress} 1`}
            />
          )}

          {/* Origin pin */}
          <circle cx={P0.x} cy={P0.y} r="9" fill="#EEF2FF" stroke="#6366F1" strokeWidth="1.5" />
          <circle cx={P0.x} cy={P0.y} r="4" fill="#6366F1" />
          <text x={P0.x} y={P0.y + 22} textAnchor="middle"
            fontSize="7.5" fill="rgba(71,85,105,0.65)"
            fontFamily="system-ui,sans-serif" fontWeight="600">Pestle Foods</text>
          <text x={P0.x} y={P0.y + 32} textAnchor="middle"
            fontSize="6.5" fill="rgba(71,85,105,0.4)"
            fontFamily="system-ui,sans-serif">Warehouse</text>

          {/* Destination pin */}
          <circle cx={P2.x} cy={P2.y} r="9"
            fill={isDelivered ? '#D1FAE5' : '#F8FAFC'}
            stroke={isDelivered ? '#059669' : 'rgba(100,116,139,0.25)'}
            strokeWidth="1.5" />
          <circle cx={P2.x} cy={P2.y} r="4"
            fill={isDelivered ? '#059669' : 'rgba(100,116,139,0.25)'} />
          <text x={P2.x} y={P2.y + 22} textAnchor="middle"
            fontSize="7.5" fill="rgba(71,85,105,0.65)"
            fontFamily="system-ui,sans-serif" fontWeight="600">Pecan St Bistro</text>
          <text x={P2.x} y={P2.y + 32} textAnchor="middle"
            fontSize="6.5" fill="rgba(71,85,105,0.4)"
            fontFamily="system-ui,sans-serif">Austin, TX</text>

          {/* Truck (moving) */}
          {!isDelivered && progress > 0.02 && (
            <g transform={`translate(${tx}, ${ty - 14})`}>
              {/* Pulse ring */}
              <circle cx="0" cy="6" r="13" fill="rgba(79,70,229,0.08)" />
              {/* Cab */}
              <rect x="-11" y="0" width="22" height="13" rx="3.5" fill="#4F46E5" />
              <rect x="4"   y="-4" width="9"  height="9"  rx="2"   fill="#6366F1" />
              {/* Windshield */}
              <rect x="5" y="-2" width="6" height="5" rx="1" fill="rgba(219,234,254,0.8)" />
              {/* Wheels */}
              <circle cx="-6" cy="13" r="3.5" fill="#1E1B4B" />
              <circle cx="8"  cy="13" r="3.5" fill="#1E1B4B" />
              <circle cx="-6" cy="13" r="1.5" fill="#4F46E5" />
              <circle cx="8"  cy="13" r="1.5" fill="#4F46E5" />
            </g>
          )}

          {/* Delivered checkmark on destination */}
          {isDelivered && (
            <>
              <circle cx={P2.x} cy={P2.y} r="15" fill="rgba(16,185,129,0.12)" />
              <text x={P2.x} y={P2.y + 1} textAnchor="middle"
                dominantBaseline="middle" fontSize="10" fill="#059669"
                fontFamily="system-ui,sans-serif" fontWeight="bold">✓</text>
            </>
          )}
        </svg>

        {/* Status line */}
        <div className="flex items-center justify-between mt-1">
          <div className="flex items-center gap-1.5">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{
                background: isDelivered ? '#059669' : '#6366F1',
                boxShadow: isDelivered
                  ? '0 0 0 3px rgba(5,150,105,0.15)'
                  : '0 0 0 3px rgba(99,102,241,0.15)',
                animation: isDelivered ? 'none' : 'pulse 2s infinite',
              }}
            />
            <span className="text-[10px] font-semibold text-brand-espresso">
              {isDelivered
                ? 'Delivered to Pecan Street Bistro'
                : isLive
                ? 'Driver en route — live GPS tracking'
                : order.status === 'processing'
                ? 'Packing your order at our warehouse'
                : 'Order confirmed — preparing for dispatch'}
            </span>
            {isLive && (
              <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full animate-pulse" style={{ background: 'rgba(99,102,241,0.1)', color: '#6366F1', border: '1px solid rgba(99,102,241,0.2)' }}>
                LIVE
              </span>
            )}
          </div>
          <span className="text-[9px] text-brand-sage/40 font-mono tabular-nums">
            {Math.round(progress * 100)}%
          </span>
        </div>
      </div>

      {/* ── Milestone timeline ── */}
      <div className="px-5 pt-4 pb-5 border-t border-brand-cream-dark/40">
        <p className="text-[9px] font-bold uppercase tracking-widest font-heading text-brand-sage/45 mb-4">
          Tracking History
        </p>

        <div className="space-y-0">
          {MILESTONES.map((m, idx) => {
            const done     = REQUIRED[idx].includes(order.status);
            const isLatest = done && !REQUIRED[idx + 1]?.includes(order.status);
            const time     = addHours(order.createdDate, m.hours);

            return (
              <div key={m.label} className="flex gap-3 pb-3.5 relative">
                {/* Connector */}
                {idx < MILESTONES.length - 1 && (
                  <div
                    className="absolute left-[9px] top-[22px]"
                    style={{
                      width: 2,
                      height: 'calc(100% - 10px)',
                      background: done ? 'rgba(79,70,229,0.14)' : 'rgba(100,116,139,0.08)',
                    }}
                  />
                )}

                {/* Node */}
                <div
                  className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center z-10 mt-0.5"
                  style={{
                    background: done
                      ? isLatest ? 'linear-gradient(135deg,#4F46E5,#059669)' : 'rgba(79,70,229,0.1)'
                      : '#fff',
                    border: done
                      ? isLatest ? 'none' : '1.5px solid rgba(79,70,229,0.25)'
                      : '1.5px solid rgba(100,116,139,0.18)',
                    boxShadow: isLatest ? '0 0 0 4px rgba(79,70,229,0.1)' : 'none',
                  }}
                >
                  {done && (
                    isLatest
                      ? <Truck size={8} color="#fff" />
                      : <Check size={8} color="#6366F1" />
                  )}
                </div>

                {/* Label */}
                <div className="flex-1 min-w-0 pb-0.5">
                  <p
                    className="text-xs font-semibold leading-tight"
                    style={{ color: done ? '#1E293B' : 'rgba(100,116,139,0.32)' }}
                  >
                    {m.label}
                  </p>
                  {done && (
                    <>
                      <p className="text-[9px] text-brand-sage/55 mt-0.5">{m.location}</p>
                      <p className="text-[9px] font-mono text-brand-sage/38 mt-0.5">{fmt(time)}</p>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
