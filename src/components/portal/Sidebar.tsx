import React from 'react';
import { usePortalState } from '../../lib/PortalStateContext';
import {
  Home, Package, ShoppingCart, ClipboardList, FileText,
  Shield, User, LogOut, ChevronRight, RefreshCw, TrendingUp, Truck,
} from 'lucide-react';
import { TextPressure } from '../TextPressure';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { currentUser, toggleRole, resetState, cart, orders } = usePortalState();
  const isAdmin  = currentUser.role === 'admin';
  const isDriver = currentUser.role === 'driver';

  interface SidebarLink {
    id: string;
    label: string;
    icon: React.ComponentType<any>;
    badge?: number;
  }

  const orderIssueCount = orders.filter(o =>
    o.status === 'delivered' &&
    Object.values(o.itemStatuses ?? {}).some(s => s === 'oos' || s === 'missing')
  ).length;

  const buyerLinks: SidebarLink[] = [
    { id: 'dashboard',  label: 'Dashboard',      icon: Home },
    { id: 'products',   label: 'Product Catalog', icon: Package },
    { id: 'cart',       label: 'My Cart',         icon: ShoppingCart, badge: cart.length > 0 ? cart.reduce((sum, item) => sum + item.quantity, 0) : undefined },
    { id: 'orders',     label: 'Order History',   icon: ClipboardList, badge: orderIssueCount > 0 ? orderIssueCount : undefined },
    { id: 'invoices',   label: 'Invoices',        icon: FileText },
  ];

  const adminLinks: SidebarLink[] = [
    { id: 'admin-dashboard', label: 'Admin Overview',    icon: TrendingUp },
    { id: 'admin-products',  label: 'Manage Inventory',  icon: Package },
    { id: 'admin-orders',    label: 'Fulfillment',       icon: ClipboardList },
    { id: 'admin-invoices',  label: 'Invoice Directory', icon: FileText },
  ];

  const driverLinks: SidebarLink[] = [
    { id: 'driver-deliveries', label: 'My Deliveries', icon: Truck },
  ];

  const activeLinks = isAdmin ? adminLinks : isDriver ? driverLinks : buyerLinks;

  return (
    <div
      className="pestle-sidebar hidden md:flex w-60 flex-col h-full z-10"
      style={{ background: '#111328', borderRight: '1px solid rgba(255,255,255,0.05)' }}
    >
      {/* ── Brand header ─────────────────────────────────── */}
      <div className="px-3 pt-6 pb-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <TextPressure
          text="PESTLE FOODS"
          splitLines
          fontSize="26px"
          minWeight={100}
          maxWeight={900}
          minWidth={65}
          maxWidth={120}
          radius={240}
          transitionMs={70}
          color="#FFFFFF"
          style={{ textAlign: 'center', letterSpacing: '0.1em' }}
        />
        <p
          className="text-[9px] font-bold tracking-[0.2em] uppercase mt-2.5 text-center"
          style={{ color: '#6366F1' }}
        >
          Wholesale Portal
        </p>
      </div>

      {/* ── Account card ─────────────────────────────────── */}
      <div className="px-4 py-3.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div
          className="flex items-center gap-3 p-3 rounded-xl"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
            style={isAdmin
              ? { background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)' }
              : { background: 'rgba(99,102,241,0.2)', border: '1px solid rgba(99,102,241,0.35)' }
            }
          >
            {isAdmin
              ? <Shield size={14} strokeWidth={2.5} className="text-white" />
              : isDriver
              ? <Truck size={14} strokeWidth={2.5} className="text-white" />
              : <User size={14} strokeWidth={2.5} style={{ color: '#818CF8' }} />
            }
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="text-xs font-semibold text-white leading-none truncate">
                {isAdmin ? 'Distributor Admin' : isDriver ? 'Alex Martinez' : currentUser.businessName}
              </p>
              <span
                className="flex-shrink-0 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase leading-none"
                style={isAdmin
                  ? { background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)', color: '#fff' }
                  : isDriver
                  ? { background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)', color: '#fff' }
                  : { background: 'rgba(99,102,241,0.18)', color: '#818CF8', border: '1px solid rgba(99,102,241,0.3)' }
                }
              >
                {isAdmin ? 'Admin' : isDriver ? 'Driver' : 'Buyer'}
              </span>
            </div>
            <p className="text-[10px] font-medium mt-1 truncate leading-none" style={{ color: 'rgba(148,163,184,0.6)' }}>
              {currentUser.email}
            </p>
          </div>
        </div>
      </div>

      {/* ── Nav links ────────────────────────────────────── */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-0.5">
        <p
          className="px-3 text-[9px] font-bold tracking-[0.15em] uppercase mb-3"
          style={{ color: 'rgba(148,163,184,0.35)' }}
        >
          {isAdmin ? 'Admin Panel' : isDriver ? 'Driver Portal' : 'Customer Portal'}
        </p>

        {activeLinks.map((link) => {
          const Icon = link.icon;
          const isActive = activeTab === link.id;
          return (
            <button
              key={link.id}
              onClick={() => setActiveTab(link.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all group ${
                isActive ? 'sidebar-active' : ''
              }`}
              style={!isActive ? { color: 'rgba(148,163,184,0.7)' } : {}}
              onMouseEnter={e => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)';
                  (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.85)';
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.background = '';
                  (e.currentTarget as HTMLElement).style.color = 'rgba(148,163,184,0.7)';
                }
              }}
            >
              <div className="flex items-center gap-3">
                <Icon
                  size={16}
                  className="flex-shrink-0 transition-all"
                  style={{ color: isActive ? '#FFFFFF' : 'rgba(148,163,184,0.5)' }}
                />
                <span>{link.label}</span>
              </div>
              {link.badge !== undefined && (
                <span
                  className="flex-shrink-0 min-w-[20px] h-5 px-1.5 flex items-center justify-center rounded-full text-[10px] font-bold leading-none"
                  style={
                    link.id === 'orders'
                      ? {
                          background: isActive ? 'rgba(255,255,255,0.25)' : 'rgba(245,158,11,0.85)',
                          color: '#fff',
                        }
                      : {
                          background: isActive
                            ? 'rgba(255,255,255,0.25)'
                            : 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
                          color: '#fff',
                        }
                  }
                >
                  {link.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* ── Footer controls ──────────────────────────────── */}
      <div
        className="px-3 pb-5 pt-3 space-y-1.5"
        style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
      >
        <button
          onClick={toggleRole}
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all"
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.06)',
            color: 'rgba(148,163,184,0.7)'
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.07)';
            (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.9)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)';
            (e.currentTarget as HTMLElement).style.color = 'rgba(148,163,184,0.7)';
          }}
        >
          <div className="flex items-center gap-2">
            <RefreshCw size={12} style={{ color: '#818CF8' }} />
            <span>Switch to {isAdmin ? 'Driver' : isDriver ? 'Buyer' : 'Admin'} View</span>
          </div>
          <ChevronRight size={12} style={{ opacity: 0.35 }} />
        </button>

        <button
          onClick={resetState}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-[11px] font-mono transition-colors"
          style={{ color: 'rgba(148,163,184,0.3)' }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.08)';
            (e.currentTarget as HTMLElement).style.color = 'rgba(248,113,113,0.8)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.background = '';
            (e.currentTarget as HTMLElement).style.color = 'rgba(148,163,184,0.3)';
          }}
          title="Clear all session data and restore defaults"
        >
          <LogOut size={11} />
          <span>Reset Data</span>
        </button>
      </div>
    </div>
  );
};
