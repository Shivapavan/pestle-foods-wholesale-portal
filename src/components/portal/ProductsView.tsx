import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { usePortalState } from '../../lib/PortalStateContext';
import { Product } from '../../types';
import { Search, Plus, Minus, ShoppingCart, Check, Sparkles, TrendingDown, Package, AlertCircle } from 'lucide-react';

// CardSwap-inspired: grid exits as one unit, cards enter staggered like the stack promoting
const gridVariants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { staggerChildren: 0.045, delayChildren: 0.04 },
  },
  exit: {
    opacity: 0,
    y: -14,
    scale: 0.985,
    filter: 'blur(2px)',
    transition: { duration: 0.15, ease: [0.4, 0, 1, 0.6] as [number,number,number,number] },
  },
};

const cardVariants = {
  initial: { opacity: 0, y: 36, scale: 0.955, filter: 'blur(3px)' },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      type: 'spring' as const,
      stiffness: 340,
      damping: 27,
      mass: 0.75,
      opacity: { duration: 0.18, ease: 'easeOut' },
      filter: { duration: 0.18, ease: 'easeOut' },
    },
  },
};

interface ProductsViewProps {
  onShowToast: (title: string, desc: string) => void;
}

const CATEGORIES = ['All', 'Indian Classics', 'Essentials', 'Specialty', 'American Produce', 'Garlic & Ginger'];

export const ProductsView: React.FC<ProductsViewProps> = ({ onShowToast }) => {
  const { products, addToCart, cart } = usePortalState();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [stockTab, setStockTab] = useState<'available' | 'out-of-stock'>('available');

  const outOfStockCount = products.filter((p) => p.stock === 0).length;

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    const matchesStock = stockTab === 'available' ? p.stock > 0 : p.stock === 0;
    return matchesSearch && matchesCategory && matchesStock;
  });

  const getQty = (id: string) => quantities[id] || 1;
  const setQty = (id: string, val: number, maxStock: number) => {
    setQuantities((prev) => ({ ...prev, [id]: Math.max(1, Math.min(val, maxStock)) }));
  };

  const isInCart = (id: string) => cart.some((item) => item.productId === id);
  const cartQty = (id: string) => cart.find((item) => item.productId === id)?.quantity ?? 0;

  const handleAddToCart = (product: Product) => {
    if (product.stock === 0) return;
    const qty = Math.min(getQty(product.id), product.stock);
    addToCart(product, qty);
    onShowToast('Item Added to Cart', `${qty}x Case of "${product.name}" added successfully.`);
    setQuantities((prev) => ({ ...prev, [product.id]: 1 }));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header row */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-brand-espresso tracking-tight">Wholesale Catalog</h1>
          <p className="text-sm text-brand-sage mt-1 font-medium">Bulk case quantities · Priority Texas shipping</p>
        </div>

        <div className="relative w-full md:w-96">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-brand-sage/60">
            <Search size={15} />
          </span>
          <input
            type="text"
            placeholder="Search products by name or description…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-brand-cream-dark focus:border-brand-sage focus:ring-1 focus:ring-brand-sage/30 rounded-xl text-sm transition-all outline-none placeholder:text-brand-sage/50"
          />
        </div>
      </div>

      {/* Stock tab toggles */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setStockTab('available')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wide transition-all border ${
            stockTab === 'available'
              ? 'border-transparent text-white'
              : 'border-transparent text-brand-sage hover:text-white/80'
          }`}
          style={
            stockTab === 'available'
              ? { background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)' }
              : { background: 'rgba(255,255,255,0.06)' }
          }
        >
          <Package size={13} />
          Available
          <span
            className="px-1.5 py-0.5 rounded-md text-[10px] font-bold leading-none"
            style={
              stockTab === 'available'
                ? { background: 'rgba(255,255,255,0.2)', color: '#fff' }
                : { background: 'rgba(255,255,255,0.1)', color: '#94A3B8' }
            }
          >
            {products.filter((p) => p.stock > 0).length}
          </span>
        </button>

        <button
          onClick={() => setStockTab('out-of-stock')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wide transition-all border ${
            stockTab === 'out-of-stock'
              ? 'border-transparent text-white'
              : 'border-transparent text-brand-sage hover:text-white/80'
          }`}
          style={
            stockTab === 'out-of-stock'
              ? { background: 'linear-gradient(135deg, #BE123C 0%, #E11D48 100%)' }
              : { background: 'rgba(255,255,255,0.06)' }
          }
        >
          <AlertCircle size={13} />
          Out of Stock
          {outOfStockCount > 0 && (
            <span
              className="px-1.5 py-0.5 rounded-md text-[10px] font-bold leading-none"
              style={
                stockTab === 'out-of-stock'
                  ? { background: 'rgba(255,255,255,0.2)', color: '#fff' }
                  : { background: 'rgba(239,68,68,0.15)', color: '#F87171' }
              }
            >
              {outOfStockCount}
            </span>
          )}
        </button>
      </div>

      {/* Category pills — horizontal scroll */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORIES.map((cat) => {
          const isSelected = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all uppercase font-heading border ${
                isSelected
                  ? 'bg-brand-amber text-brand-espresso border-brand-amber shadow-sm'
                  : 'bg-white text-brand-sage border-brand-cream-dark hover:border-brand-sage/40 hover:text-brand-espresso'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Out of stock header banner — animates with the grid */}
      <AnimatePresence mode="wait">
        {stockTab === 'out-of-stock' && (
          <motion.div
            key="oos-banner"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: 'easeOut' } }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.14 } }}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#F87171' }}
          >
            <AlertCircle size={16} style={{ color: '#EF4444', flexShrink: 0 }} />
            <span>
              These items are currently out of stock. Check back on the next delivery cycle or{' '}
              <a href="mailto:orders@pestlefoods.com" className="underline hover:opacity-80 transition-opacity">
                email orders@pestlefoods.com
              </a>{' '}
              to request restocking.
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid — re-mounts and staggers on every category / stock-tab change */}
      <AnimatePresence mode="wait">
        {filteredProducts.length === 0 ? (
          <motion.div
            key={`empty-${stockTab}-${activeCategory}`}
            variants={gridVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="text-center py-20 bg-white rounded-2xl border border-brand-cream-dark/60 soft-shadow"
          >
            <Package size={40} className="mx-auto mb-4 text-brand-sage/25" />
            <h3 className="font-heading font-bold text-base text-brand-espresso">
              {stockTab === 'out-of-stock' ? 'All Items In Stock' : 'No Products Found'}
            </h3>
            <p className="text-sm text-brand-sage mt-1 max-w-sm mx-auto">
              {stockTab === 'out-of-stock'
                ? 'Great news — nothing is out of stock right now.'
                : 'Try adjusting your search or switching categories.'}
            </p>
          </motion.div>
        ) : (
          <motion.div
            key={`grid-${stockTab}-${activeCategory}`}
            variants={gridVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          >
          {filteredProducts.map((product) => {
            const currentQty = getQty(product.id);
            const inCartFlag = isInCart(product.id);
            const isOutOfStock = product.stock === 0;

            return (
              <motion.div
                key={product.id}
                variants={cardVariants}
                className={`bg-white rounded-xl border overflow-hidden soft-shadow flex flex-col transition-all duration-200 group ${
                  isOutOfStock
                    ? 'border-red-500/25 opacity-80'
                    : 'border-brand-cream-dark/60 hover:-translate-y-1.5 hover:shadow-xl hover:border-brand-sage/20'
                }`}
              >
                {/* Image */}
                <div className="h-44 w-full bg-brand-cream-dark overflow-hidden relative flex items-center justify-center flex-shrink-0">
                  {product.imageUrl ? (
                    <>
                      <img
                        src={product.imageUrl}
                        alt=""
                        className={`w-full h-full object-cover transition-transform duration-500 ${
                          isOutOfStock ? 'grayscale' : 'group-hover:scale-105'
                        }`}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = 'none';
                          const fallback = (e.currentTarget as HTMLImageElement).nextElementSibling as HTMLElement;
                          if (fallback) fallback.style.display = 'flex';
                        }}
                      />
                      <div className="absolute inset-0 flex-col items-center justify-center gap-2" style={{ display: 'none' }}>
                        <Package size={32} className="text-brand-sage/25" />
                        <span className="text-[10px] font-medium" style={{ color: '#4B5563' }}>{product.category}</span>
                      </div>
                    </>
                  ) : (
                    <Package size={32} className="text-brand-sage/25" />
                  )}

                  {/* Out of stock overlay */}
                  {isOutOfStock && (
                    <div
                      className="absolute inset-0 flex items-center justify-center"
                      style={{ background: 'rgba(0,0,0,0.45)' }}
                    >
                      <div
                        className="px-3 py-1.5 rounded-lg font-bold text-xs tracking-widest uppercase text-white flex items-center gap-1.5"
                        style={{ background: '#BE123C', letterSpacing: '0.1em' }}
                      >
                        <AlertCircle size={12} />
                        Out of Stock
                      </div>
                    </div>
                  )}

                  {/* Top-left status badges (only for in-stock) */}
                  {!isOutOfStock && (
                    <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
                      {product.isNew && (
                        <span className="bg-brand-forest text-white text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md shadow flex items-center gap-1 leading-tight">
                          <Sparkles size={8} className="text-brand-amber-light" />
                          New
                        </span>
                      )}
                      {product.priceDropped && (
                        <span className="bg-brand-amber text-brand-espresso text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md shadow flex items-center gap-1 leading-tight">
                          <TrendingDown size={8} />
                          Price Drop
                        </span>
                      )}
                      {product.backInStock && (
                        <span className="bg-emerald-600 text-white text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md shadow flex items-center gap-1 leading-tight">
                          <Package size={8} />
                          Back
                        </span>
                      )}
                    </div>
                  )}

                  {/* Bottom-right stock badge (only for in-stock) */}
                  {!isOutOfStock && (
                    <div className="absolute bottom-2 right-2">
                      <span className={`text-[10px] font-semibold font-mono px-2 py-0.5 rounded-md shadow-sm border leading-tight ${
                        product.stock < 5
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : product.stock < 10
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-white/90 text-brand-sage border-brand-cream-dark'
                      }`}>
                        {product.stock < 5 ? `Low: ${product.stock}` : `${product.stock} avail.`}
                      </span>
                    </div>
                  )}
                </div>

                {/* Card body */}
                <div className="p-4 flex-1 flex flex-col">
                  <div className="space-y-1 flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-brand-amber font-heading">
                      {product.category}
                    </span>
                    <h3 className={`font-heading font-bold text-sm leading-snug transition-colors ${
                      isOutOfStock ? 'text-brand-sage' : 'text-brand-espresso group-hover:text-brand-forest'
                    }`}>
                      {product.name}
                    </h3>
                    <p className="text-[11px] text-brand-sage font-medium">
                      {product.packSize}
                    </p>
                    {/* Live stock indicator */}
                    <div className="flex items-center gap-1.5 py-0.5">
                      <div
                        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{
                          background: isOutOfStock ? '#EF4444'
                            : product.stock < 5 ? '#F59E0B'
                            : '#10B981'
                        }}
                      />
                      <span
                        className="text-[11px] font-semibold tabular-nums"
                        style={{
                          color: isOutOfStock ? '#F87171'
                            : product.stock < 5 ? '#F59E0B'
                            : '#6B7280'
                        }}
                      >
                        {isOutOfStock ? 'Out of stock' : `${product.stock} cases in stock`}
                      </span>
                    </div>
                    <p className="text-[11px] text-brand-sage/80 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  </div>

                  {/* Price & controls */}
                  <div className="pt-3 mt-3 border-t border-brand-cream-dark/40 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <div className="flex items-baseline gap-1">
                        <span className={`text-lg font-bold font-heading ${isOutOfStock ? 'text-brand-sage/60' : 'text-brand-forest'}`}>
                          ${product.casePrice.toFixed(2)}
                        </span>
                        <span className="text-[10px] text-brand-sage font-medium">/case</span>
                      </div>
                      {product.priceDropped && product.previousPrice && (
                        <span className="text-xs line-through text-brand-sage/60 font-medium">
                          ${product.previousPrice.toFixed(2)}
                        </span>
                      )}
                    </div>

                    {isOutOfStock ? (
                      <div
                        className="w-full h-9 flex items-center justify-center gap-2 rounded-lg text-xs font-bold uppercase tracking-wide"
                        style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#F87171' }}
                      >
                        <AlertCircle size={13} />
                        Out of Stock
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        {/* Qty stepper */}
                        <div className="flex items-center border border-brand-cream-dark rounded-lg bg-brand-cream/40 overflow-hidden h-9">
                          <button
                            onClick={() => setQty(product.id, currentQty - 1, product.stock)}
                            className="w-8 flex items-center justify-center text-brand-sage hover:text-brand-espresso hover:bg-brand-cream-dark/50 h-full transition-colors"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-8 text-center text-xs font-bold font-mono text-brand-espresso">
                            {currentQty}
                          </span>
                          <button
                            onClick={() => setQty(product.id, currentQty + 1, product.stock)}
                            disabled={currentQty >= product.stock}
                            className="w-8 flex items-center justify-center text-brand-sage hover:text-brand-espresso hover:bg-brand-cream-dark/50 h-full transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        {/* Add to cart */}
                        <button
                          onClick={() => handleAddToCart(product)}
                          className={`flex-1 h-9 px-3 rounded-lg font-heading font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                            inCartFlag
                              ? 'bg-brand-sage-light text-brand-forest border border-brand-sage/25 hover:bg-brand-cream-dark'
                              : 'btn-spice'
                          }`}
                        >
                          {inCartFlag ? (
                            <>
                              <Check size={13} />
                              <span>In Cart · {cartQty(product.id)}</span>
                            </>
                          ) : (
                            <>
                              <ShoppingCart size={13} />
                              <span>Add to Cart</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
