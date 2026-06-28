import React, { useState } from 'react';
import { usePortalState } from '../../lib/PortalStateContext';
import { Product } from '../../types';
import { Package, Plus, Save, Edit2, Check, RefreshCw, Trash2, Tag, TrendingDown, Sparkles } from 'lucide-react';

interface AdminProductsViewProps {
  onShowToast: (title: string, desc: string) => void;
}

export const AdminProductsView: React.FC<AdminProductsViewProps> = ({ onShowToast }) => {
  const { products, setProducts } = usePortalState();
  const [showAddForm, setShowAddForm] = useState(false);

  // New product form states
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Indian Classics');
  const [newPackSize, setNewPackSize] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newStock, setNewStock] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newImg, setNewImg] = useState('');
  const [isNewBadge, setIsNewBadge] = useState(false);
  const [isPriceDropBadge, setIsPriceDropBadge] = useState(false);

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newPackSize || !newPrice || !newStock) return;

    const newProd: Product = {
      id: `prod-${Date.now()}`,
      name: newName,
      category: newCategory,
      packSize: newPackSize,
      casePrice: parseFloat(newPrice),
      stock: parseInt(newStock),
      description: newDesc || 'No description supplied.',
      imageUrl: newImg || 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=500&auto=format&fit=crop&q=60',
      isNew: isNewBadge,
      priceDropped: isPriceDropBadge
    };

    setProducts((prev) => [...prev, newProd]);
    onShowToast("Catalog Updated", `New product "${newName}" successfully introduced.`);

    // Reset Form
    setNewName('');
    setNewPackSize('');
    setNewPrice('');
    setNewStock('');
    setNewDesc('');
    setNewImg('');
    setIsNewBadge(false);
    setIsPriceDropBadge(false);
    setShowAddForm(false);
  };

  const handleUpdatePrice = (id: string, price: string) => {
    const val = parseFloat(price);
    if (isNaN(val)) return;

    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, casePrice: val } : p))
    );
    onShowToast("Price Updated", "Wholesale case price changed successfully.");
  };

  const handleUpdateStock = (id: string, stock: string) => {
    const val = parseInt(stock);
    if (isNaN(val)) return;

    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, stock: val } : p))
    );
    onShowToast("Stock Levels Adjusted", "Inventory quantities updated.");
  };

  const handleDeleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    onShowToast("Product Removed", "Item taken out of wholesale catalog.");
  };

  const handleToggleBadge = (id: string, badgeType: 'isNew' | 'priceDropped' | 'backInStock') => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [badgeType]: !p[badgeType] } : p))
    );
    onShowToast("Promo Status Changed", "Marketing badge updated.");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-brand-espresso tracking-tight">Wholesale Catalog & Prices</h1>
          <p className="text-sm text-brand-sage mt-1 font-medium">Control inventory levels, case packaging, and trade pricing structures</p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-spice px-4 py-2.5 text-xs rounded-xl flex items-center gap-1.5 self-start"
        >
          <Plus size={15} />
          <span>{showAddForm ? 'Close Editor' : 'Introduce New Product'}</span>
        </button>
      </div>

      {/* Add New Product Form Slider */}
      {showAddForm && (
        <form onSubmit={handleCreateProduct} className="p-6 bg-white rounded-2xl border border-brand-sage/20 shadow-lg space-y-4 animate-fade-in">
          <h3 className="font-heading font-bold text-base text-brand-espresso pb-3 border-b border-brand-cream-dark">
            Introduce Product to Catalog
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-espresso">Product Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Traditional Fresh Paneer Cubes"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full px-3.5 py-2 border border-brand-cream-dark rounded-xl text-xs outline-none focus:border-brand-sage"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-espresso">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full px-3.5 py-2 border border-brand-cream-dark rounded-xl text-xs outline-none focus:border-brand-sage font-semibold text-brand-espresso"
              >
                <option value="Indian Classics">Indian Classics</option>
                <option value="Essentials">Essentials</option>
                <option value="Specialty">Specialty</option>
                <option value="American Produce">American Produce</option>
                <option value="Garlic & Ginger">Garlic & Ginger</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-espresso">Pack Packaging Size</label>
              <input
                type="text"
                required
                placeholder="e.g. Case of 12 x 500g pouches"
                value={newPackSize}
                onChange={(e) => setNewPackSize(e.target.value)}
                className="w-full px-3.5 py-2 border border-brand-cream-dark rounded-xl text-xs outline-none focus:border-brand-sage"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-espresso">Wholesale Case Price ($)</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="120.00"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="w-full px-3.5 py-2 border border-brand-cream-dark rounded-xl text-xs outline-none focus:border-brand-sage"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-espresso">Initial Cases Stock</label>
              <input
                type="number"
                required
                placeholder="50"
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                className="w-full px-3.5 py-2 border border-brand-cream-dark rounded-xl text-xs outline-none focus:border-brand-sage"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-espresso">Image URL</label>
              <input
                type="url"
                placeholder="https://..."
                value={newImg}
                onChange={(e) => setNewImg(e.target.value)}
                className="w-full px-3.5 py-2 border border-brand-cream-dark rounded-xl text-xs outline-none focus:border-brand-sage"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-brand-espresso">Description</label>
            <textarea
              placeholder="Provide wholesome gourmet description..."
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="w-full px-3.5 py-2 border border-brand-cream-dark rounded-xl text-xs outline-none focus:border-brand-sage"
            ></textarea>
          </div>

          {/* Badges */}
          <div className="flex gap-4 items-center">
            <label className="flex items-center gap-2 text-xs font-semibold text-brand-espresso cursor-pointer">
              <input
                type="checkbox"
                checked={isNewBadge}
                onChange={(e) => setIsNewBadge(e.target.checked)}
                className="rounded border-brand-cream-dark text-brand-forest focus:ring-brand-sage"
              />
              <span className="flex items-center gap-1">
                <Sparkles size={12} className="text-brand-amber" />
                <span>Mark as "NEW"</span>
              </span>
            </label>

            <label className="flex items-center gap-2 text-xs font-semibold text-brand-espresso cursor-pointer">
              <input
                type="checkbox"
                checked={isPriceDropBadge}
                onChange={(e) => setIsPriceDropBadge(e.target.checked)}
                className="rounded border-brand-cream-dark text-brand-forest focus:ring-brand-sage"
              />
              <span className="flex items-center gap-1">
                <TrendingDown size={12} className="text-brand-amber" />
                <span>Mark as "PRICE DROP"</span>
              </span>
            </label>
          </div>

          <div className="pt-2 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 border border-brand-cream-dark text-brand-espresso font-heading font-semibold text-xs rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-spice px-5 py-2 text-xs rounded-xl"
            >
              Add to Wholesale Catalog
            </button>
          </div>
        </form>
      )}

      {/* Spreadsheet grid of products */}
      <div className="bg-white rounded-2xl border border-brand-cream-dark/65 overflow-hidden soft-shadow">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-brand-cream border-b border-brand-cream-dark text-brand-sage font-heading font-bold uppercase tracking-wider text-[10px]">
                <th className="p-4 pl-6">Product Details</th>
                <th className="p-4">Category</th>
                <th className="p-4">Promos</th>
                <th className="p-4">Wholesale Price</th>
                <th className="p-4">Stock (cases)</th>
                <th className="p-4 pr-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-cream-dark/40">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-brand-cream/10 transition-colors">
                  {/* Name and size */}
                  <td className="p-4 pl-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-brand-cream-dark overflow-hidden flex-shrink-0 flex items-center justify-center border border-brand-cream-dark/50">
                        {p.imageUrl ? (
                          <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                          <Package size={16} className="text-brand-sage/40" />
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-brand-espresso text-sm leading-tight">{p.name}</p>
                        <p className="text-[10px] text-brand-sage mt-0.5 font-mono">{p.packSize}</p>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="p-4 font-semibold text-brand-espresso">{p.category}</td>

                  {/* Promos */}
                  <td className="p-4">
                    <div className="flex gap-1.5 flex-wrap">
                      <button
                        onClick={() => handleToggleBadge(p.id, 'isNew')}
                        className={`px-2 py-0.5 rounded text-[9px] font-bold border transition-colors ${
                          p.isNew 
                            ? 'bg-brand-forest text-white border-brand-forest' 
                            : 'bg-white text-brand-sage/50 border-brand-cream-dark'
                        }`}
                        title="Toggle NEW status"
                      >
                        NEW
                      </button>
                      <button
                        onClick={() => handleToggleBadge(p.id, 'priceDropped')}
                        className={`px-2 py-0.5 rounded text-[9px] font-bold border transition-colors ${
                          p.priceDropped 
                            ? 'bg-brand-amber text-brand-espresso border-brand-amber/40' 
                            : 'bg-white text-brand-sage/50 border-brand-cream-dark'
                        }`}
                        title="Toggle PRICE DROP status"
                      >
                        DROP
                      </button>
                      <button
                        onClick={() => handleToggleBadge(p.id, 'backInStock')}
                        className={`px-2 py-0.5 rounded text-[9px] font-bold border transition-colors ${
                          p.backInStock 
                            ? 'bg-brand-sage text-white border-brand-sage' 
                            : 'bg-white text-brand-sage/50 border-brand-cream-dark'
                        }`}
                        title="Toggle BACK status"
                      >
                        BACK
                      </button>
                    </div>
                  </td>

                  {/* Case price edit */}
                  <td className="p-4">
                    <div className="flex items-center gap-1.5 max-w-[5.5rem] bg-brand-cream/30 border border-brand-cream-dark px-2 py-1 rounded-lg">
                      <span className="text-brand-sage font-bold">$</span>
                      <input
                        type="number"
                        step="0.1"
                        defaultValue={p.casePrice}
                        onBlur={(e) => handleUpdatePrice(p.id, e.target.value)}
                        className="w-full bg-transparent font-bold font-mono text-brand-espresso text-xs border-0 outline-none p-0 focus:ring-0"
                      />
                    </div>
                  </td>

                  {/* Case stock edit */}
                  <td className="p-4">
                    <input
                      type="number"
                      defaultValue={p.stock}
                      onBlur={(e) => handleUpdateStock(p.id, e.target.value)}
                      className="w-16 bg-brand-cream/30 border border-brand-cream-dark font-bold font-mono text-brand-espresso text-xs rounded-lg px-2 py-1 text-center outline-none focus:border-brand-sage"
                    />
                  </td>

                  {/* Actions */}
                  <td className="p-4 pr-6 text-center">
                    <button
                      onClick={() => handleDeleteProduct(p.id)}
                      className="p-1.5 rounded-lg text-brand-sage hover:text-red-500 hover:bg-red-500/15 transition-colors"
                      title="Delist from Wholesale Catalog"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
