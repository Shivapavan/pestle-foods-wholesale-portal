import React from 'react';
import { usePortalState } from '../../lib/PortalStateContext';
import { Home, Package, ShoppingCart, ClipboardList, FileText, TrendingUp, Truck } from 'lucide-react';

interface MobileNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ activeTab, setActiveTab }) => {
  const { currentUser, cart } = usePortalState();
  const isAdmin  = currentUser.role === 'admin';
  const isDriver = currentUser.role === 'driver';

  const buyerLinks = [
    { id: 'dashboard', label: 'Home',     icon: Home },
    { id: 'products',  label: 'Catalog',  icon: Package },
    { id: 'cart',      label: 'Cart',     icon: ShoppingCart, badge: cart.length > 0 ? cart.reduce((s, i) => s + i.quantity, 0) : undefined },
    { id: 'orders',    label: 'Orders',   icon: ClipboardList },
    { id: 'invoices',  label: 'Invoices', icon: FileText },
  ];

  const adminLinks = [
    { id: 'admin-dashboard', label: 'Overview',  icon: TrendingUp },
    { id: 'admin-products',  label: 'Inventory', icon: Package },
    { id: 'admin-orders',    label: 'Fulfill',   icon: ClipboardList },
    { id: 'admin-invoices',  label: 'Invoices',  icon: FileText },
  ];

  const driverLinks = [
    { id: 'driver-deliveries', label: 'Deliveries', icon: Truck },
  ];

  const links = isAdmin ? adminLinks : isDriver ? driverLinks : buyerLinks;

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around px-1"
      style={{
        background: '#111328',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        paddingTop: '8px',
        paddingBottom: 'max(12px, env(safe-area-inset-bottom))',
      }}
    >
      {links.map(({ id, label, icon: Icon, badge }: { id: string; label: string; icon: React.ComponentType<any>; badge?: number }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all relative min-w-[56px]"
            style={{
              color: isActive ? '#818CF8' : 'rgba(148,163,184,0.5)',
              background: isActive ? 'rgba(99,102,241,0.12)' : 'transparent',
            }}
          >
            <div className="relative">
              <Icon size={21} />
              {badge !== undefined && (
                <span
                  className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full font-bold text-[9px] flex items-center justify-center leading-none text-white"
                  style={{ background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)' }}
                >
                  {badge}
                </span>
              )}
            </div>
            <span className="text-[10px] font-semibold leading-none">{label}</span>
          </button>
        );
      })}
    </nav>
  );
};
