import React, { useState } from 'react';
import { usePortalState } from '../../lib/PortalStateContext';
import { Package, Users, ClipboardList, TrendingUp, ArrowRight, Check, Play, Upload } from 'lucide-react';
import { OrderStatus } from '../../types';
import { StockImportModal } from './StockImportModal';

interface AdminDashboardViewProps {
  setActiveTab: (tab: string) => void;
  onShowToast: (title: string, desc: string) => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ setActiveTab, onShowToast }) => {
  const { products, orders, updateOrderStatus, setProducts } = usePortalState();
  const [showImport, setShowImport] = useState(false);

  const handleStockImport = (updates: Array<{ productId: string; addQty: number }>) => {
    setProducts(prev =>
      prev.map(p => {
        const update = updates.find(u => u.productId === p.id);
        return update ? { ...p, stock: p.stock + update.addQty } : p;
      })
    );
    const total = updates.reduce((s, u) => s + u.addQty, 0);
    onShowToast('Stock Updated', `Added ${total} cases across ${updates.length} product${updates.length !== 1 ? 's' : ''}.`);
  };

  // Status mapping colors
  const statusColors = {
    pending: 'bg-amber-100 text-amber-900 border-amber-200',
    confirmed: 'bg-blue-100 text-blue-900 border-blue-200',
    processing: 'bg-indigo-100 text-indigo-900 border-indigo-200',
    shipped: 'bg-purple-100 text-purple-900 border-purple-200',
    delivered: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    cancelled: 'bg-red-100 text-red-900 border-red-200'
  };

  // Calculate metrics
  const totalProducts = products.length;
  const totalCustomers = 2; // Pecan Street Bistro + Alamo Cafe
  const totalOrders = orders.length;
  const revenue = orders.reduce((sum, order) => sum + order.total, 0);

  const pendingOrders = orders.filter(o => o.status === 'pending');
  const lowStockProducts = products.filter(p => p.stock < 10);

  const handleAdvanceStatus = (orderId: string, currentStatus: OrderStatus) => {
    let nextStatus: OrderStatus = 'confirmed';
    if (currentStatus === 'pending') nextStatus = 'confirmed';
    else if (currentStatus === 'confirmed') nextStatus = 'processing';
    else if (currentStatus === 'processing') nextStatus = 'shipped';
    else if (currentStatus === 'shipped') nextStatus = 'delivered';

    updateOrderStatus(orderId, nextStatus);
    onShowToast("Order Status Updated", `Status updated to ${nextStatus.toUpperCase()} successfully.`);
  };

  const handleRefillStock = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stock: p.stock + 50 } : p))
    );
    onShowToast("Inventory Replenished", `Added 50 cases of stock to catalog.`);
  };

  const statsCards = [
    { label: 'Catalog Products', value: totalProducts, icon: Package, color: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
    { label: 'Wholesale Accounts', value: totalCustomers, icon: Users, color: 'bg-blue-50 text-blue-700 border-blue-100' },
    { label: 'Wholesale Orders', value: totalOrders, icon: ClipboardList, color: 'bg-amber-50 text-brand-amber border-brand-amber/25' },
    { label: 'Accumulated Revenue', value: `$${revenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: TrendingUp, color: 'bg-brand-sage-light/20 text-brand-forest border-brand-sage/20' }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {showImport && (
        <StockImportModal
          products={products}
          onApply={handleStockImport}
          onClose={() => setShowImport(false)}
        />
      )}

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-brand-espresso tracking-tight">Admin Business Overview</h1>
          <p className="text-sm text-brand-sage mt-1 font-medium">Global wholesale metrics, outstanding fulfillments, and stock directories</p>
        </div>
        <button
          onClick={() => setShowImport(true)}
          className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl text-[12px] font-bold transition-all"
          style={{
            background: 'rgba(99,102,241,0.12)',
            border: '1px solid rgba(99,102,241,0.25)',
            color: '#818CF8',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,0.2)';
            (e.currentTarget as HTMLElement).style.color = '#A5B4FC';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,0.12)';
            (e.currentTarget as HTMLElement).style.color = '#818CF8';
          }}
        >
          <Upload size={14} />
          Import Stock
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statsCards.map((c, idx) => {
          const Icon = c.icon;
          return (
            <div key={idx} className="bg-white rounded-2xl border border-brand-cream-dark/60 p-5 soft-shadow">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs text-brand-sage font-bold tracking-wider uppercase font-heading">{c.label}</span>
                <div className={`p-2.5 rounded-xl border ${c.color}`}>
                  <Icon size={16} />
                </div>
              </div>
              <p className="text-2xl font-bold font-heading text-brand-espresso tracking-tight">
                {c.value}
              </p>
              <p className="text-[10px] text-brand-sage mt-1">Real-time synchronized ledger</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Pending fulfillments table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-brand-cream-dark/60 p-6 soft-shadow space-y-4">
          <div className="flex items-center justify-between border-b border-brand-cream-dark pb-4">
            <h3 className="font-heading font-bold text-lg text-brand-espresso">Pending Fulfillments</h3>
            <button 
              onClick={() => setActiveTab('admin-orders')}
              className="text-xs font-bold text-brand-amber hover:text-brand-amber-light flex items-center gap-1 transition-all"
            >
              <span>Fulfillment Center</span>
              <ArrowRight size={12} />
            </button>
          </div>

          {pendingOrders.length === 0 ? (
            <div className="py-12 text-center text-brand-sage/60 space-y-2">
              <Check size={32} className="mx-auto text-emerald-500 bg-emerald-50 p-1.5 rounded-full" />
              <p className="text-xs font-bold text-brand-espresso">All Orders Dispatched</p>
              <p className="text-[11px] text-brand-sage">No pending wholesale checkouts need approval currently.</p>
            </div>
          ) : (
            <div className="divide-y divide-brand-cream-dark/30">
              {pendingOrders.map((order) => (
                <div key={order.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-brand-espresso bg-brand-cream-dark px-2 py-0.5 rounded">
                        {order.orderNumber}
                      </span>
                      <span className="text-[11px] font-bold text-brand-amber">
                        {order.businessName}
                      </span>
                    </div>
                    <p className="text-xs text-brand-sage font-medium mt-1.5">
                      Items: {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-0 pt-2.5 sm:pt-0 border-brand-cream-dark/40">
                    <span className="font-bold text-brand-espresso text-sm font-heading">${order.total.toFixed(2)}</span>
                    <button
                      onClick={() => handleAdvanceStatus(order.id, order.status)}
                      className="btn-spice px-3 py-1.5 text-[11px] rounded-lg flex items-center gap-1"
                    >
                      <Play size={10} className="fill-current" />
                      <span>Approve</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low inventory notifications */}
        <div className="bg-white rounded-2xl border border-brand-cream-dark/60 p-6 soft-shadow space-y-4">
          <div className="flex items-center justify-between border-b border-brand-cream-dark pb-4">
            <h3 className="font-heading font-bold text-lg text-brand-espresso">Low Stock Alert</h3>
            <span className="px-2 py-0.5 bg-rose-50 text-rose-700 text-[10px] font-bold rounded-full border border-rose-100">
              {lowStockProducts.length} warnings
            </span>
          </div>

          <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
            {lowStockProducts.map((p) => (
              <div key={p.id} className="flex items-center justify-between text-xs p-3.5 rounded-xl border border-brand-cream-dark/40 bg-brand-cream/10">
                <div className="min-w-0 pr-2">
                  <p className="font-bold text-brand-espresso truncate">{p.name}</p>
                  <p className="text-[10px] text-brand-sage mt-0.5">Stock level: <strong className="text-rose-600">{p.stock} cases</strong></p>
                </div>
                <button
                  onClick={() => handleRefillStock(p.id)}
                  className="px-2.5 py-1.5 bg-white border border-brand-cream-dark hover:border-brand-sage text-brand-espresso hover:text-brand-forest font-semibold rounded-lg text-[10px] shadow-sm transition-all whitespace-nowrap"
                >
                  Refill (+50)
                </button>
              </div>
            ))}

            {lowStockProducts.length === 0 && (
              <div className="py-12 text-center text-brand-sage/50">
                <Check size={24} className="mx-auto text-emerald-500 mb-2" />
                <p className="text-xs">Inventory levels are healthy across all categories!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
