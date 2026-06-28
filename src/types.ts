export type UserRole = 'buyer' | 'admin' | 'driver';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  businessName?: string;
  accountBalance?: number;
  creditLimit?: number;
  pastDue?: boolean;
  pastDueAmount?: number;
  pastDueDays?: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  packSize: string;
  casePrice: number;
  previousPrice?: number;
  isNew?: boolean;
  priceDropped?: boolean;
  backInStock?: boolean;
  imageUrl?: string;
  stock: number;
  description: string;
}

export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export type ItemFulfillmentStatus = 'ok' | 'missing' | 'oos' | 'damaged';

export interface ItemQtyBreakdown {
  ok: number;
  damaged: number;
  missing: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdDate: string;
  items: {
    productId: string;
    name: string;
    category: string;
    quantity: number;
    price: number;
    packSize: string;
    imageUrl?: string;
  }[];
  status: OrderStatus;
  total: number;
  customerName: string;
  businessName: string;
  poNumber?: string;
  deliveryDate?: string;
  deliveryNotes?: string;
  /** Per-item fulfillment flags: key = item array index, value = fulfillment status */
  itemStatuses?: Record<number, ItemFulfillmentStatus>;
  /** Per-item qty breakdown logged by driver: how many ok / damaged / missing per item */
  itemQtyBreakdown?: Record<number, ItemQtyBreakdown>;
  /** ISO timestamp set when admin marks order as shipped — drives live GPS simulation */
  shippedAt?: string;
  /** ISO timestamp set when driver confirms delivery */
  deliveredAt?: string;
  /** Optional note added by driver at delivery time */
  driverNote?: string;
}

export type InvoiceStatus = 'paid' | 'unpaid' | 'past_due';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  createdDate: string;
  dueDate: string;
  amount: number;
  status: InvoiceStatus;
  orderNumber: string;
  paidDate?: string;
}
