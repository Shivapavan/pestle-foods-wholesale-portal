import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { usePortalState } from '../../lib/PortalStateContext';
import {
  Home, Package, ShoppingCart, ClipboardList, FileText,
  TrendingUp, Truck, X, ChevronRight, RefreshCw, LogOut, Shield, User,
} from 'lucide-react';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({ open, onClose, activeTab, setActiveTab }) => {
  const { currentUser, toggleRole, resetState, cart, orders } = usePortalState();
  const isAdmin  = currentUser.role === 'admin';
  const isDriver = currentUser.role === 'driver';

  const orderIssueCount = orders.filter(o =>
    o.status === 'delivered' &&
    Object.values(o.itemStatuses ?? {}).some(s => s === 'oos' || s === 'missing')
  ).length;

  const buyerLinks = [
    { id: 'dashboard',  label: 'Dashboard',      icon: Home },
    { id: 'products',   label: 'Product Catalog', icon: Package },
    { id: 'cart',       label: 'My Cart',         icon: ShoppingCart, badge: cart.length > 0 ? cart.reduce((s, i) => s + i.quantity, 0) : undefined },
    { id: 'orders',     label: 'Order History',   icon: ClipboardList, badge: orderIssueCount > 0 ? orderIssueCount : undefined },
    { id: 'invoices',   label: 'Invoices',        icon: FileText },
  ];

  const adminLinks = [
    { id: 'admin-dashboard', label: 'Admin Overview',   icon: TrendingUp },
    { id: 'admin-products',  label: 'Manage Inventory', icon: Package },
    { id: 'admin-orders',    label: 'Fulfillment',      icon: ClipboardList },
    { id: 'admin-invoices',  label: 'Invoice Directory',icon: FileText },
  ];

  const driverLinks = [
    { id: 'driver-deliveries', label: 'My Deliveries', icon: Truck },
  ];

  const links = isAdmin ? adminLinks : isDriver ? driverLinks : buyerLinks;

  const handleNav = (id: string) => {
    setActiveTab(id);
    onClose();
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            style={{
              position: 'fixed', inset: 0, zIndex: 9998,
              background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(2px)',
            }}
          />

          {/* Drawer panel */}
          <motion.div
            key="drawer"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 34, mass: 0.9 }}
            style={{
              position: 'fixed', top: 0, left: 0, bottom: 0,
              width: '280px', zIndex: 9999,
              background: '#111328',
              borderRight: '1px solid rgba(255,255,255,0.07)',
              display: 'flex', flexDirection: 'column',
            }}
          >
            {/* Drawer header */}
            <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ fontWeight: 800, fontSize: '15px', color: '#fff', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Pestle Foods</p>
                <p style={{ fontSize: '10px', fontWeight: 700, color: '#6366F1', letterSpacing: '0.18em', textTransform: 'uppercase', marginTop: '2px' }}>Wholesale Portal</p>
              </div>
              <button
                onClick={onClose}
                style={{ width: '32px', height: '32px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: '#94A3B8' }}
              >
                <X size={15} />
              </button>
            </div>

            {/* Account card */}
            <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{
                  width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: isAdmin ? 'linear-gradient(135deg,#4F46E5,#7C3AED)' : 'rgba(99,102,241,0.2)',
                  border: isAdmin ? 'none' : '1px solid rgba(99,102,241,0.35)',
                }}>
                  {isAdmin ? <Shield size={14} color="#fff" /> : isDriver ? <Truck size={14} color="#fff" /> : <User size={14} color="#818CF8" />}
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <p style={{ fontSize: '12px', fontWeight: 600, color: '#fff', lineHeight: 1, marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {isAdmin ? 'Distributor Admin' : isDriver ? 'Alex Martinez' : currentUser.businessName}
                  </p>
                  <p style={{ fontSize: '10px', color: 'rgba(148,163,184,0.6)', lineHeight: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{currentUser.email}</p>
                </div>
                <span style={{
                  flexShrink: 0, fontSize: '9px', fontWeight: 700, padding: '3px 6px', borderRadius: '4px', textTransform: 'uppercase', lineHeight: 1,
                  background: isAdmin ? 'linear-gradient(135deg,#4F46E5,#7C3AED)' : isDriver ? 'linear-gradient(135deg,#059669,#10B981)' : 'rgba(99,102,241,0.18)',
                  color: isAdmin || isDriver ? '#fff' : '#818CF8',
                  border: isAdmin || isDriver ? 'none' : '1px solid rgba(99,102,241,0.3)',
                }}>
                  {isAdmin ? 'Admin' : isDriver ? 'Driver' : 'Buyer'}
                </span>
              </div>
            </div>

            {/* Nav links */}
            <nav style={{ flex: 1, padding: '12px', overflowY: 'auto' }}>
              <p style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(148,163,184,0.35)', padding: '0 12px', marginBottom: '10px' }}>
                {isAdmin ? 'Admin Panel' : isDriver ? 'Driver Portal' : 'Customer Portal'}
              </p>
              {links.map(({ id, label, icon: Icon, badge }: any) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    onClick={() => handleNav(id)}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '11px 12px', borderRadius: '12px', marginBottom: '2px',
                      fontSize: '13px', fontWeight: 500, transition: 'all 0.15s',
                      background: isActive ? 'linear-gradient(135deg,rgba(99,102,241,0.2),rgba(139,92,246,0.15))' : 'transparent',
                      border: isActive ? '1px solid rgba(99,102,241,0.25)' : '1px solid transparent',
                      color: isActive ? '#fff' : 'rgba(148,163,184,0.75)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <Icon size={17} style={{ flexShrink: 0, color: isActive ? '#818CF8' : 'rgba(148,163,184,0.5)' }} />
                      <span>{label}</span>
                    </div>
                    {badge !== undefined && (
                      <span style={{
                        minWidth: '20px', height: '18px', padding: '0 5px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        borderRadius: '9999px', fontSize: '10px', fontWeight: 700, color: '#fff',
                        background: id === 'orders' ? 'rgba(245,158,11,0.85)' : 'linear-gradient(135deg,#4F46E5,#7C3AED)',
                      }}>
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Footer */}
            <div style={{ padding: '12px 12px 28px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <button
                onClick={() => { toggleRole(); onClose(); }}
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: 500, color: 'rgba(148,163,184,0.7)', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', marginBottom: '8px' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <RefreshCw size={12} color="#818CF8" />
                  <span>Switch to {isAdmin ? 'Driver' : isDriver ? 'Buyer' : 'Admin'} View</span>
                </div>
                <ChevronRight size={12} style={{ opacity: 0.35 }} />
              </button>
              <button
                onClick={() => { resetState(); onClose(); }}
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '8px', borderRadius: '12px', fontSize: '11px', fontFamily: 'monospace', color: 'rgba(148,163,184,0.35)' }}
              >
                <LogOut size={11} /> Reset Data
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};
