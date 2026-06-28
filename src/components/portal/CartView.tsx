import React, { useState } from 'react';
import { usePortalState } from '../../lib/PortalStateContext';
import { ShoppingCart, Trash2, ArrowLeft, Calendar, FileCheck, Truck, ShoppingBag, CheckCircle, Clock } from 'lucide-react';
import { motion } from 'motion/react';

interface CartViewProps {
  setActiveTab: (tab: string) => void;
  onShowToast: (title: string, desc: string) => void;
}

export const CartView: React.FC<CartViewProps> = ({ setActiveTab, onShowToast }) => {
  const { cart, updateCartQuantity, removeFromCart, placeOrder } = usePortalState();
  const [poNumber, setPoNumber] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [placedOrder, setPlacedOrder] = useState<import('../../types').Order | null>(null);

  const [deliveryDate, setDeliveryDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  });

  const subtotal = cart.reduce((sum, item) => sum + item.product.casePrice * item.quantity, 0);
  const deliveryCost = 0;
  const total = subtotal + deliveryCost;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const order = placeOrder(deliveryNotes, poNumber, deliveryDate);
    setPlacedOrder(order);
    onShowToast('Wholesale Order Placed', `Order ${order.orderNumber} is pending confirmation.`);
  };

  if (placedOrder) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="max-w-xl mx-auto text-center py-12 px-6 bg-white rounded-2xl border border-brand-cream-dark/60 soft-shadow mt-6"
      >
        <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={34} strokeWidth={1.5} />
        </div>
        <span className="text-[10px] font-mono tracking-widest text-brand-amber font-bold uppercase">Order Confirmed</span>
        <h1 className="font-heading font-bold text-2xl sm:text-3xl text-brand-espresso mt-2">
          Thank you for your order!
        </h1>
        <p className="text-sm text-brand-sage mt-2">
          Your order has been recorded and an invoice has been generated under net terms.
        </p>

        <div className="my-8 p-5 bg-brand-cream/60 rounded-xl border border-brand-cream-dark/50 text-left text-xs space-y-3">
          <div className="flex justify-between border-b border-brand-cream-dark pb-2.5 font-semibold">
            <span className="text-brand-sage">Order Number</span>
            <span className="font-mono text-brand-espresso">{placedOrder.orderNumber}</span>
          </div>
          <div className="flex justify-between border-b border-brand-cream-dark pb-2.5">
            <span className="text-brand-sage">Purchase Order (PO)</span>
            <span className="text-brand-espresso font-medium">{poNumber || 'N/A'}</span>
          </div>
          <div className="flex justify-between border-b border-brand-cream-dark pb-2.5">
            <span className="text-brand-sage">Requested Delivery</span>
            <span className="text-brand-espresso font-medium flex items-center gap-1">
              <Calendar size={11} className="text-brand-sage" />
              {new Date(deliveryDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
          <div className="flex justify-between border-b border-brand-cream-dark pb-2.5">
            <span className="text-brand-sage">Delivery Method</span>
            <span className="text-brand-espresso font-medium flex items-center gap-1">
              <Truck size={11} className="text-brand-sage" />
              Pestle Logistics (Free)
            </span>
          </div>
          <div className="flex justify-between font-bold text-sm pt-1">
            <span className="text-brand-forest">Total (On Account)</span>
            <span className="text-brand-forest">${placedOrder.total.toFixed(2)}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => setActiveTab('products')}
            className="btn-spice px-5 py-2.5 text-xs rounded-xl"
          >
            Continue Shopping
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className="px-5 py-2.5 bg-brand-cream hover:bg-brand-cream-dark text-brand-espresso font-heading font-bold text-xs rounded-xl border border-brand-cream-dark transition-colors"
          >
            Track Order
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-heading font-bold text-2xl sm:text-3xl text-brand-espresso tracking-tight">Your Cart</h1>
        <p className="text-sm text-brand-sage mt-1 font-medium">Review wholesale case items before placing your order</p>
      </div>

      {cart.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-2xl border border-brand-cream-dark/60 soft-shadow">
          <ShoppingCart size={44} className="mx-auto mb-4 text-brand-sage/25" />
          <h3 className="font-heading font-bold text-lg text-brand-espresso">Your Cart is Empty</h3>
          <p className="text-sm text-brand-sage mt-1.5 max-w-sm mx-auto mb-6">
            Browse our fresh produce catalog — Indian Classics, Specialty items, and more — to build your wholesale order.
          </p>
          <button
            onClick={() => setActiveTab('products')}
            className="btn-spice inline-flex items-center gap-2 px-5 py-2.5 text-xs rounded-xl"
          >
            <ShoppingCart size={14} />
            Browse Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Cart items */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-brand-cream-dark/60 soft-shadow overflow-hidden">
            <div className="flex items-center gap-2 px-6 py-4 border-b border-brand-cream-dark">
              <ShoppingBag size={16} className="text-brand-sage" />
              <h3 className="font-heading font-bold text-base text-brand-espresso">
                Cart Items
              </h3>
              <span className="ml-1 text-xs font-medium text-brand-sage">
                ({cart.reduce((sum, item) => sum + item.quantity, 0)} cases)
              </span>
            </div>

            <div className="divide-y divide-brand-cream-dark/40">
              {cart.map((item) => (
                <div key={item.productId} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-4">
                  {/* Product info */}
                  <div className="flex items-center gap-3.5 flex-1 min-w-0">
                    <div className="w-14 h-14 rounded-lg bg-brand-cream-dark overflow-hidden flex-shrink-0 flex items-center justify-center border border-brand-cream-dark/60">
                      {item.product.imageUrl ? (
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ShoppingBag size={18} className="text-brand-sage/40" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[9px] font-bold tracking-widest uppercase text-brand-amber font-heading leading-none">
                        {item.product.category}
                      </span>
                      <h4 className="font-heading font-bold text-sm text-brand-espresso truncate mt-0.5 leading-snug">
                        {item.product.name}
                      </h4>
                      <p className="text-[11px] text-brand-sage font-medium mt-0.5">
                        {item.product.packSize} · ${item.product.casePrice.toFixed(2)}/case
                      </p>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    {/* Qty stepper — clean, no broken icon refs */}
                    <div className="flex items-center border border-brand-cream-dark rounded-lg bg-brand-cream/30 overflow-hidden h-9">
                      <button
                        onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}
                        className="w-8 flex items-center justify-center text-brand-sage hover:text-brand-espresso hover:bg-brand-cream-dark/50 h-full transition-colors text-base font-bold"
                      >
                        <span>-</span>
                      </button>
                      <span className="w-8 text-center text-xs font-bold font-mono text-brand-espresso">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                        className="w-8 flex items-center justify-center text-brand-sage hover:text-brand-espresso hover:bg-brand-cream-dark/50 h-full transition-colors text-base font-bold"
                      >
                        <span>+</span>
                      </button>
                    </div>

                    <div className="text-right min-w-[4.5rem]">
                      <p className="font-bold text-sm text-brand-espresso font-heading">
                        ${(item.product.casePrice * item.quantity).toFixed(2)}
                      </p>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.productId)}
                      className="p-1.5 text-brand-sage/50 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Remove item"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order summary + form */}
          <form onSubmit={handleCheckout} className="bg-white rounded-xl border border-brand-cream-dark/60 soft-shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-brand-cream-dark">
              <h3 className="font-heading font-bold text-base text-brand-espresso">Order Details</h3>
            </div>

            <div className="px-6 py-5 space-y-5">
              {/* PO number */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-brand-espresso flex items-center gap-1.5 font-heading">
                  <FileCheck size={13} className="text-brand-sage" />
                  Purchase Order (PO) #
                </label>
                <input
                  type="text"
                  placeholder="e.g. PO-742-BIS"
                  value={poNumber}
                  onChange={(e) => setPoNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-brand-cream-dark rounded-lg text-xs outline-none focus:border-brand-sage focus:ring-1 focus:ring-brand-sage/25 transition-colors"
                />
                <p className="text-[10px] text-brand-sage font-medium">Optional — for your accounting reference.</p>
              </div>

              {/* Delivery date */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-brand-espresso flex items-center gap-1.5 font-heading">
                  <Calendar size={13} className="text-brand-sage" />
                  Requested Arrival Date
                </label>
                <input
                  type="date"
                  required
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-brand-cream-dark rounded-lg text-xs font-medium outline-none focus:border-brand-sage transition-colors"
                />
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-brand-espresso flex items-center gap-1.5 font-heading">
                  <Truck size={13} className="text-brand-sage" />
                  Delivery Notes
                </label>
                <textarea
                  placeholder="e.g. Deliver to rear loading dock between 8–11 AM…"
                  rows={3}
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-brand-cream-dark rounded-lg text-xs outline-none focus:border-brand-sage transition-colors resize-none"
                />
              </div>

              {/* Summary block */}
              <div className="p-4 rounded-lg bg-brand-cream/60 border border-brand-cream-dark/50 space-y-2 text-xs">
                <div className="flex justify-between text-brand-sage">
                  <span>Case Subtotal</span>
                  <span className="font-bold text-brand-espresso">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-brand-sage">
                  <span>Wholesale Delivery</span>
                  <span className="font-bold text-emerald-700 text-[10px] uppercase tracking-wide">Free</span>
                </div>
                <div className="flex justify-between border-t border-brand-cream-dark/70 pt-2 font-bold text-sm">
                  <span className="text-brand-espresso">Order Total</span>
                  <span className="text-brand-forest">${total.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="btn-spice w-full h-11 text-xs rounded-xl flex items-center justify-center gap-2"
              >
                <Clock size={14} />
                <span>Place Order — Net 14 Terms</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
