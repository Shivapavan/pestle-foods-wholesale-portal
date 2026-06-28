import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Product, CartItem, Order, Invoice, OrderStatus, ItemFulfillmentStatus, ItemQtyBreakdown } from '../types';
import { INITIAL_PRODUCTS, INITIAL_CUSTOMERS, INITIAL_ORDERS, INITIAL_INVOICES } from '../data';

const DATA_VERSION = '3.4';
// Clear stale localStorage when the product catalog changes
if (typeof window !== 'undefined' && localStorage.getItem('pf_data_version') !== DATA_VERSION) {
  localStorage.clear();
  localStorage.setItem('pf_data_version', DATA_VERSION);
}

interface PortalState {
  currentUser: User;
  setCurrentUser: (user: User) => void;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  cart: CartItem[];
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  orders: Order[];
  placeOrder: (notes?: string, poNumber?: string, deliveryDate?: string) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  invoices: Invoice[];
  payInvoice: (invoiceId: string) => void;
  createInvoiceForOrder: (order: Order) => Invoice;
  updateItemStatus: (orderId: string, itemIdx: number, status: ItemFulfillmentStatus | null) => void;
  saveItemQtyBreakdown: (orderId: string, breakdown: Record<number, ItemQtyBreakdown>) => void;
  updateOrderItemQuantity: (orderId: string, itemIdx: number, newQty: number) => void;
  setDriverNote: (orderId: string, note: string) => void;
  toggleRole: () => void;
  resetState: () => void;
}

const PortalStateContext = createContext<PortalState | undefined>(undefined);

export const PortalStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial states or fetch from localStorage
  const [currentUser, setCurrentUser] = useState<User>(() => {
    try {
      const saved = localStorage.getItem('pf_user');
      return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS[0];
    } catch { return INITIAL_CUSTOMERS[0]; }
  });

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('pf_products');
      return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    } catch { return INITIAL_PRODUCTS; }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('pf_cart');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem('pf_orders');
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch { return INITIAL_ORDERS; }
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    try {
      const saved = localStorage.getItem('pf_invoices');
      return saved ? JSON.parse(saved) : INITIAL_INVOICES;
    } catch { return INITIAL_INVOICES; }
  });

  // Save states on changes
  useEffect(() => {
    localStorage.setItem('pf_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('pf_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('pf_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('pf_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('pf_invoices', JSON.stringify(invoices));
  }, [invoices]);

  // Cart operations
  const addToCart = (product: Product, quantity: number) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { productId: product.id, product, quantity }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => setCart([]);

  // Place Order
  const placeOrder = (notes?: string, poNumber?: string, deliveryDate?: string) => {
    const total = cart.reduce((sum, item) => sum + item.product.casePrice * item.quantity, 0);
    const orderNum = `PF-ORDER-${Date.now().toString().slice(-6)}`;
    const newOrder: Order = {
      id: `order-${Date.now()}`,
      orderNumber: orderNum,
      createdDate: new Date().toISOString(),
      items: cart.map((item) => ({
        productId: item.productId,
        name: item.product.name,
        category: item.product.category,
        quantity: item.quantity,
        price: item.product.casePrice,
        packSize: item.product.packSize,
        imageUrl: item.product.imageUrl
      })),
      status: 'pending',
      total,
      customerName: currentUser.businessName || 'Wholesale Account',
      businessName: currentUser.businessName || 'Wholesale Account',
      poNumber: poNumber || undefined,
      deliveryDate: deliveryDate || undefined,
      deliveryNotes: notes || undefined,
    };

    // Update orders list
    setOrders((prev) => [newOrder, ...prev]);

    // Generate Invoice for this order automatically
    createInvoiceForOrder(newOrder);

    // Decrement stock for each ordered product
    setProducts((prev) =>
      prev.map((product) => {
        const cartItem = cart.find((item) => item.productId === product.id);
        if (cartItem) {
          return { ...product, stock: Math.max(0, product.stock - cartItem.quantity) };
        }
        return product;
      })
    );

    // Update customer account balance
    if (currentUser.role === 'buyer') {
      setCurrentUser((prev) => ({
        ...prev,
        accountBalance: (prev.accountBalance || 0) + total
      }));
    }

    // Clear Cart
    clearCart();

    return newOrder;
  };

  // Update order status (Admin / Driver) — stamps timestamps for GPS simulation
  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const extra: Partial<typeof order> = { status };
        if (status === 'shipped'   && !order.shippedAt)   extra.shippedAt   = new Date().toISOString();
        if (status === 'delivered' && !order.deliveredAt) extra.deliveredAt = new Date().toISOString();
        return { ...order, ...extra };
      })
    );
  };

  // Update per-item fulfillment status (Admin)
  const updateItemStatus = (orderId: string, itemIdx: number, status: ItemFulfillmentStatus | null) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const itemStatuses = { ...(order.itemStatuses ?? {}) };
        if (status === null) delete itemStatuses[itemIdx];
        else itemStatuses[itemIdx] = status;
        return { ...order, itemStatuses };
      })
    );
  };

  // Save driver per-item qty breakdown (ok / damaged / missing counts)
  const saveItemQtyBreakdown = (orderId: string, breakdown: Record<number, ItemQtyBreakdown>) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, itemQtyBreakdown: breakdown } : order
      )
    );
  };

  // Admin edits item quantity — recalculates order total
  const updateOrderItemQuantity = (orderId: string, itemIdx: number, newQty: number) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const items = order.items.map((item, i) =>
          i === itemIdx ? { ...item, quantity: newQty } : item
        );
        const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        return { ...order, items, total };
      })
    );
  };

  // Save driver delivery note
  const setDriverNote = (orderId: string, note: string) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, driverNote: note } : order))
    );
  };

  // Pay Invoice
  const payInvoice = (invoiceId: string) => {
    const inv = invoices.find((i) => i.id === invoiceId);
    if (!inv || inv.status === 'paid') return;

    setInvoices((prev) =>
      prev.map((i) =>
        i.id === invoiceId
          ? { ...i, status: 'paid' as const, paidDate: new Date().toISOString() }
          : i
      )
    );

    if (currentUser.role === 'buyer') {
      const newBalance = Math.max(0, (currentUser.accountBalance || 0) - inv.amount);
      let newPastDueAmount = currentUser.pastDueAmount || 0;
      let isPastDue = currentUser.pastDue || false;
      if (inv.status === 'past_due') {
        newPastDueAmount = Math.max(0, newPastDueAmount - inv.amount);
        if (newPastDueAmount <= 0) isPastDue = false;
      }
      setCurrentUser((prev) => ({
        ...prev,
        accountBalance: newBalance,
        pastDue: isPastDue,
        pastDueAmount: newPastDueAmount,
        pastDueDays: isPastDue ? prev.pastDueDays : 0,
      }));
    }
  };

  // Create invoice for order (used on checkout)
  const createInvoiceForOrder = (order: Order): Invoice => {
    const invNum = `PF-INV-${Math.floor(2000 + Math.random() * 8000)}`;
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14); // 14-day net terms

    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: invNum,
      createdDate: order.createdDate,
      dueDate: dueDate.toISOString(),
      amount: order.total,
      status: 'unpaid',
      orderNumber: order.orderNumber
    };

    setInvoices((prev) => [newInvoice, ...prev]);
    return newInvoice;
  };

  // Cycle role: buyer → admin → driver → buyer
  const toggleRole = () => {
    if (currentUser.role === 'buyer') {
      setCurrentUser(INITIAL_CUSTOMERS.find(c => c.role === 'admin')!);
    } else if (currentUser.role === 'admin') {
      setCurrentUser(INITIAL_CUSTOMERS.find(c => c.role === 'driver')!);
    } else {
      setCurrentUser(INITIAL_CUSTOMERS.find(c => c.role === 'buyer')!);
    }
  };

  // Reset all states
  const resetState = () => {
    localStorage.removeItem('pf_user');
    localStorage.removeItem('pf_products');
    localStorage.removeItem('pf_cart');
    localStorage.removeItem('pf_orders');
    localStorage.removeItem('pf_invoices');
    setCurrentUser(INITIAL_CUSTOMERS[0]);
    setProducts(INITIAL_PRODUCTS);
    setCart([]);
    setOrders(INITIAL_ORDERS);
    setInvoices(INITIAL_INVOICES);
  };

  return (
    <PortalStateContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        products,
        setProducts,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        orders,
        placeOrder,
        updateOrderStatus,
        invoices,
        payInvoice,
        createInvoiceForOrder,
        updateItemStatus,
        saveItemQtyBreakdown,
        updateOrderItemQuantity,
        setDriverNote,
        toggleRole,
        resetState,
      }}
    >
      {children}
    </PortalStateContext.Provider>
  );
};

export const usePortalState = () => {
  const context = useContext(PortalStateContext);
  if (context === undefined) {
    throw new Error('usePortalState must be used within a PortalStateProvider');
  }
  return context;
};
