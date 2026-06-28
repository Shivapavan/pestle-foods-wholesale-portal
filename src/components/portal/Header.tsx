import React, { useState, useEffect } from 'react';
import { usePortalState } from '../../lib/PortalStateContext';
import { ShoppingCart, Bell, Wallet, ShieldCheck, Menu } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isMobile?: boolean;
  onMenuOpen?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab, isMobile = false, onMenuOpen }) => {
  const { currentUser, cart } = usePortalState();
  const isAdmin = currentUser.role === 'admin';

  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard':       return 'Account Overview';
      case 'products':        return 'Wholesale Product Catalog';
      case 'cart':            return 'Shopping Cart';
      case 'orders':          return 'Your Placed Orders';
      case 'invoices':        return 'Invoices & Ledger';
      case 'admin-dashboard': return 'Admin Business Dashboard';
      case 'admin-products':  return 'Product Stock & Prices';
      case 'admin-orders':    return 'Order Fulfillment Center';
      case 'admin-invoices':  return 'Wholesale Ledger Directory';
      default: return 'Portal';
    }
  };

  const getTabSubtitle = () => {
    switch (activeTab) {
      case 'dashboard':       return "Welcome back — here's your account at a glance";
      case 'products':        return 'Bulk case pricing · Priority Texas shipping';
      case 'cart':            return 'Review items and submit your wholesale order';
      case 'orders':          return 'Track fulfillment, manifests, and delivery status';
      case 'invoices':        return 'Settle balances and audit payment history';
      case 'admin-dashboard': return 'System-wide distributor analytics';
      case 'admin-products':  return 'Manage stock levels and case pricing';
      case 'admin-orders':    return 'Process and fulfill incoming orders';
      case 'admin-invoices':  return 'View all customer invoices and settlements';
      default: return isAdmin ? 'System wide distributor logs' : 'Net 14 wholesale payment terms apply';
    }
  };

  const [dbgWidth, setDbgWidth] = useState(0);
  useEffect(() => {
    setDbgWidth(window.innerWidth);
    const handler = () => setDbgWidth(window.innerWidth);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  const usedCredit = currentUser.accountBalance || 0;
  const limit = currentUser.creditLimit || 1;
  const utilizationPercent = Math.min(100, Math.round((usedCredit / limit) * 100));

  /* ── Mobile header ─────────────────────────────────────────────────── */
  if (isMobile) {
    return (
      <>
      <header
        style={{
          height: '56px', display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', padding: '0 16px',
          background: '#111328', borderBottom: '1px solid rgba(255,255,255,0.07)',
          flexShrink: 0,
        }}
      >
        {/* Hamburger */}
        <button
          onClick={onMenuOpen}
          style={{ width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#94A3B8', flexShrink: 0 }}
        >
          <Menu size={18} />
        </button>

        {/* Brand — centered */}
        <div style={{ textAlign: 'center', flex: 1 }}>
          <p style={{ fontWeight: 800, fontSize: '13px', color: '#fff', letterSpacing: '0.1em', textTransform: 'uppercase', lineHeight: 1 }}>Pestle Foods</p>
          <p style={{ fontSize: '9px', fontWeight: 700, color: '#6366F1', letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: '2px', lineHeight: 1 }}>Wholesale</p>
        </div>

        {/* Cart icon */}
        {!isAdmin ? (
          <button
            onClick={() => setActiveTab('cart')}
            style={{ width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#94A3B8', position: 'relative', flexShrink: 0 }}
          >
            <ShoppingCart size={17} />
            {cart.length > 0 && (
              <span style={{
                position: 'absolute', top: '-5px', right: '-5px',
                minWidth: '17px', height: '17px', padding: '0 4px',
                background: 'linear-gradient(135deg,#4F46E5,#7C3AED)',
                border: '2px solid #111328', borderRadius: '9999px',
                fontSize: '9px', fontWeight: 700, color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1,
              }}>
                {cart.reduce((s, i) => s + i.quantity, 0)}
              </span>
            )}
          </button>
        ) : (
          <div style={{ width: '36px' }} />
        )}
      </header>
      {/* DEBUG BAR — remove after confirming layout works */}
      <div style={{ background: '#1a1a2e', padding: '3px 16px', fontSize: '10px', fontFamily: 'monospace', color: '#4ade80', borderBottom: '1px solid rgba(74,222,128,0.2)', display: 'flex', gap: '12px', flexShrink: 0 }}>
        <span>isMobile: {String(isMobile)}</span>
        <span>innerW: {dbgWidth}px</span>
        <span>screen: {typeof window !== 'undefined' ? window.screen.width : '?'}px</span>
        <span>MQ: {typeof window !== 'undefined' ? String(window.matchMedia('(max-width:767px)').matches) : '?'}</span>
      </div>
      </>
    );
  }

  /* ── Desktop header ────────────────────────────────────────────────── */
  return (
    <header className="h-16 flex items-center justify-between px-6 z-0" style={{ background: '#111328', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
      <div>
        <h2 className="font-bold text-base tracking-tight text-white leading-tight">{getTabTitle()}</h2>
        <p className="text-[11px] font-medium mt-0.5 leading-none" style={{ color: '#64748B' }}>{getTabSubtitle()}</p>
      </div>

      <div className="flex items-center gap-4">
        {!isAdmin && (
          <div className="flex items-center gap-4 pr-4 border-r border-brand-cream-dark">
            <div className="w-[130px]">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-medium flex items-center gap-1" style={{ color: '#64748B' }}>
                  <Wallet size={10} style={{ color: '#818CF8' }} /> Credit Utilized
                </span>
                <span className={`text-[10px] font-bold ${utilizationPercent > 85 ? 'text-red-400' : 'text-white'}`}>
                  {utilizationPercent}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${utilizationPercent}%`, background: utilizationPercent > 85 ? '#EF4444' : 'linear-gradient(90deg,#6366F1,#8B5CF6)' }}
                />
              </div>
            </div>
            <div className="px-3 py-1.5 rounded-lg text-center min-w-[100px]" style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
              <p className="text-[9px] font-semibold uppercase tracking-widest leading-none" style={{ color: '#64748B' }}>Account Balance</p>
              <p className="text-xs font-bold mt-0.5 leading-none" style={{ color: '#818CF8' }}>
                ${(currentUser.accountBalance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        )}

        {isAdmin && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold" style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)', color: '#818CF8' }}>
            <ShieldCheck size={13} style={{ color: '#6366F1' }} />
            <span>Admin Session</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          {!isAdmin && (
            <button
              onClick={() => setActiveTab('cart')}
              className="relative w-9 h-9 flex items-center justify-center rounded-lg transition-all"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#94A3B8' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,0.15)'; (e.currentTarget as HTMLElement).style.color = '#818CF8'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'; (e.currentTarget as HTMLElement).style.color = '#94A3B8'; }}
            >
              <ShoppingCart size={15} />
              {cart.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full font-bold text-[9px] flex items-center justify-center leading-none text-white" style={{ background: 'linear-gradient(135deg,#4F46E5,#7C3AED)', border: '2px solid #111328' }}>
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </button>
          )}
          <button
            onClick={() => setActiveTab(currentUser.pastDue && !isAdmin ? 'invoices' : isAdmin ? 'admin-dashboard' : 'dashboard')}
            className="relative w-9 h-9 flex items-center justify-center rounded-lg transition-all"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#94A3B8' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,0.15)'; (e.currentTarget as HTMLElement).style.color = '#818CF8'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'; (e.currentTarget as HTMLElement).style.color = '#94A3B8'; }}
          >
            <Bell size={15} />
            {currentUser.pastDue && !isAdmin && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 animate-ping" style={{ border: '2px solid #111328' }} />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
