import React, { createContext, useContext, useState, useCallback } from 'react';
import { Product, CartItem, Transaction } from '@/types/pos';
import { initialProducts, initialTransactions } from '@/data/mockData';
import { generateTransactionId } from '@/lib/formatters';

interface POSContextType {
  products: Product[];
  cart: CartItem[];
  transactions: Transaction[];
  
  // Product actions
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  updateStock: (id: string, quantity: number) => void;
  
  // Cart actions
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  
  // Transaction actions
  createTransaction: (paymentMethod: Transaction['paymentMethod'], discount?: number, customerName?: string) => Transaction;
  getTransactionsByDate: (startDate: Date, endDate: Date) => Transaction[];
}

const POSContext = createContext<POSContextType | undefined>(undefined);

export const POSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);

  // Product actions
  const addProduct = useCallback((productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newProduct: Product = {
      ...productData,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setProducts(prev => [...prev, newProduct]);
  }, []);

  const updateProduct = useCallback((id: string, productData: Partial<Product>) => {
    setProducts(prev => prev.map(p => 
      p.id === id ? { ...p, ...productData, updatedAt: new Date() } : p
    ));
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  }, []);

  const updateStock = useCallback((id: string, quantity: number) => {
    setProducts(prev => prev.map(p => 
      p.id === id ? { ...p, stock: p.stock + quantity, updatedAt: new Date() } : p
    ));
  }, []);

  // Cart actions
  const addToCart = useCallback((product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  }, []);

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev => prev.map(item => 
      item.product.id === productId ? { ...item, quantity } : item
    ));
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // Transaction actions
  const createTransaction = useCallback((
    paymentMethod: Transaction['paymentMethod'],
    discount: number = 0,
    customerName?: string
  ): Transaction => {
    const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const tax = Math.round(subtotal * 0.1);
    const total = subtotal + tax - discount;

    const transaction: Transaction = {
      id: generateTransactionId(),
      items: [...cart],
      subtotal,
      tax,
      discount,
      total,
      paymentMethod,
      status: 'completed',
      cashierName: 'Admin',
      customerName,
      createdAt: new Date(),
    };

    // Update stock
    cart.forEach(item => {
      updateStock(item.product.id, -item.quantity);
    });

    setTransactions(prev => [transaction, ...prev]);
    clearCart();

    return transaction;
  }, [cart, updateStock, clearCart]);

  const getTransactionsByDate = useCallback((startDate: Date, endDate: Date): Transaction[] => {
    return transactions.filter(t => {
      const transactionDate = new Date(t.createdAt);
      return transactionDate >= startDate && transactionDate <= endDate;
    });
  }, [transactions]);

  return (
    <POSContext.Provider value={{
      products,
      cart,
      transactions,
      addProduct,
      updateProduct,
      deleteProduct,
      updateStock,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      createTransaction,
      getTransactionsByDate,
    }}>
      {children}
    </POSContext.Provider>
  );
};

export const usePOS = () => {
  const context = useContext(POSContext);
  if (!context) {
    throw new Error('usePOS must be used within a POSProvider');
  }
  return context;
};
