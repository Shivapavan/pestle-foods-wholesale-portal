import React, { useState, useEffect } from 'react';
import { PortalStateProvider, usePortalState } from './lib/PortalStateContext';
import { Sidebar } from './components/portal/Sidebar';
import { Header } from './components/portal/Header';
import { DashboardView } from './components/portal/DashboardView';
import { ProductsView } from './components/portal/ProductsView';
import { CartView } from './components/portal/CartView';
import { OrdersView } from './components/portal/OrdersView';
import { InvoicesView } from './components/portal/InvoicesView';
import { AdminDashboardView } from './components/admin/AdminDashboardView';
import { AdminProductsView } from './components/admin/AdminProductsView';
import { AdminOrdersView } from './components/admin/AdminOrdersView';
import { AdminInvoicesView } from './components/admin/AdminInvoicesView';
import { DriverPortalView } from './components/driver/DriverPortalView';
import { MobileDrawer } from './components/portal/MobileDrawer';
import { Bell, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// CardSwap-inspired page transition variants
// Exit  → current view drops down like the front card leaving the stack
// Entry → new view rises from depth (y + scale + blur) with elastic spring
const pageVariants = {
  initial: {
    opacity: 0,
    y: 52,
    scale: 0.965,
    filter: 'blur(3px)',
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      type: 'spring' as const,
      stiffness: 310,
      damping: 26,
      mass: 0.85,
      // blur + fade resolve slightly ahead of the spring so letters are readable
      opacity: { duration: 0.2, ease: 'easeOut' },
      filter: { duration: 0.22, ease: 'easeOut' },
    },
  },
  exit: {
    opacity: 0,
    y: -22,
    scale: 0.975,
    filter: 'blur(2px)',
    transition: {
      duration: 0.17,
      ease: [0.4, 0, 1, 0.6],
    },
  },
};

const PortalContainer: React.FC = () => {
  const { currentUser } = usePortalState();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState<{ title: string; desc: string } | null>(null);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 767px)').matches);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Synchronize active views when switching user roles
  useEffect(() => {
    if (currentUser.role === 'admin') {
      if (!activeTab.startsWith('admin-')) setActiveTab('admin-dashboard');
    } else if (currentUser.role === 'driver') {
      setActiveTab('driver-deliveries');
    } else {
      if (activeTab.startsWith('admin-') || activeTab.startsWith('driver-')) {
        setActiveTab('dashboard');
      }
    }
  }, [currentUser.role, activeTab]);

  const showToast = (title: string, desc: string) => {
    setToast({ title, desc });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  const renderActiveView = () => {
    switch (activeTab) {
      // Buyer Views
      case 'dashboard':
        return <DashboardView setActiveTab={setActiveTab} />;
      case 'products':
        return <ProductsView onShowToast={showToast} />;
      case 'cart':
        return <CartView setActiveTab={setActiveTab} onShowToast={showToast} />;
      case 'orders':
        return <OrdersView />;
      case 'invoices':
        return <InvoicesView onShowToast={showToast} />;

      // Driver Views
      case 'driver-deliveries':
        return <DriverPortalView onShowToast={showToast} />;

      // Admin Views
      case 'admin-dashboard':
        return <AdminDashboardView setActiveTab={setActiveTab} onShowToast={showToast} />;
      case 'admin-products':
        return <AdminProductsView onShowToast={showToast} />;
      case 'admin-orders':
        return <AdminOrdersView onShowToast={showToast} />;
      case 'admin-invoices':
        return <AdminInvoicesView onShowToast={showToast} />;

      default:
        return <DashboardView setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden font-sans" style={{ backgroundColor: 'transparent' }}>
      {/* Ambient grain overlay — mix-blend-mode:overlay adds texture without obscuring content */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          zIndex: 9996,
          opacity: 0.045,
          backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='256' height='256' filter='url(%23g)'/%3E%3C/svg%3E\")",
          backgroundSize: '256px 256px',
          mixBlendMode: 'overlay' as React.CSSProperties['mixBlendMode'],
        }}
      />

      {/* Sidebar — desktop only */}
      {!isMobile && <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden" style={{ backgroundColor: 'transparent' }}>
        {/* Top Header */}
        <Header activeTab={activeTab} setActiveTab={setActiveTab} isMobile={isMobile} onMenuOpen={() => setDrawerOpen(true)} />

        {/* Dynamic Screen View Window */}
        <main
          className="flex-1 overflow-y-auto relative"
          style={{ perspective: '1200px', padding: isMobile ? '20px 16px' : '32px' }}
        >
          <div style={{ maxWidth: '80rem', margin: '0 auto', paddingBottom: isMobile ? '32px' : '48px' }}>
            {/* Mobile page title */}
            {isMobile && (
              <div style={{ marginBottom: '20px' }}>
                <h1 style={{ fontSize: '30px', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                  {(() => {
                    switch (activeTab) {
                      case 'dashboard': return 'Overview';
                      case 'products': return 'Catalog';
                      case 'cart': return 'My Cart';
                      case 'orders': return 'Orders';
                      case 'invoices': return 'Invoices';
                      case 'admin-dashboard': return 'Overview';
                      case 'admin-products': return 'Inventory';
                      case 'admin-orders': return 'Fulfillment';
                      case 'admin-invoices': return 'Invoices';
                      case 'driver-deliveries': return 'Deliveries';
                      default: return 'Portal';
                    }
                  })()}
                </h1>
                <p style={{ fontSize: '13px', color: '#64748B', marginTop: '5px', lineHeight: 1.4 }}>
                  {(() => {
                    switch (activeTab) {
                      case 'dashboard': return "Welcome back — here's your account at a glance";
                      case 'products': return 'Bulk case pricing · Priority Texas shipping';
                      case 'cart': return 'Review and submit your wholesale order';
                      case 'orders': return 'Track fulfillment and delivery status';
                      case 'invoices': return 'Settle balances and audit payment history';
                      case 'admin-dashboard': return 'System-wide distributor analytics';
                      case 'admin-products': return 'Manage stock levels and case pricing';
                      case 'admin-orders': return 'Process and fulfill incoming orders';
                      case 'admin-invoices': return 'View all customer invoices';
                      case 'driver-deliveries': return 'Your active and completed deliveries';
                      default: return '';
                    }
                  })()}
                </p>
              </div>
            )}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeTab}
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                style={{ transformOrigin: 'center 0%', willChange: 'transform, opacity, filter' }}
              >
                {renderActiveView()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        {/* Mobile drawer */}
        {isMobile && (
          <MobileDrawer
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />
        )}
      </div>

      {/* Custom Floating Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.25, cubicBezier: [0.16, 1, 0.3, 1] }}
            className="fixed top-6 right-6 z-50 rounded-2xl text-white shadow-2xl flex items-start gap-3.5 max-w-sm pointer-events-auto overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #1E2238 0%, #252B44 100%)',
              border: '1px solid rgba(99,102,241,0.3)',
              padding: '16px 18px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5), 0 2px 8px rgba(99,102,241,0.2)'
            }}
          >
            <div
              className="p-1.5 rounded-lg flex-shrink-0"
              style={{ background: 'rgba(99,102,241,0.18)', border: '1px solid rgba(99,102,241,0.3)' }}
            >
              <Bell size={14} style={{ color: '#818CF8' }} />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-heading font-bold text-xs text-white leading-tight">
                {toast.title}
              </h4>
              <p className="text-[11px] font-medium mt-1 leading-normal" style={{ color: 'rgba(148,163,184,0.85)' }}>
                {toast.desc}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  return (
    <PortalStateProvider>
      <PortalContainer />
    </PortalStateProvider>
  );
}
