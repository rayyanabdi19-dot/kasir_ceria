export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  category: string;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Transaction {
  id: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'qris' | 'transfer';
  status: 'completed' | 'pending' | 'cancelled';
  cashierName: string;
  customerName?: string;
  createdAt: Date;
}

export interface DailyReport {
  date: string;
  totalTransactions: number;
  totalRevenue: number;
  totalItems: number;
  averageTransaction: number;
}

export interface Category {
  id: string;
  name: string;
  color: string;
}
