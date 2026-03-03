import { ProductGrid } from '@/components/cashier/ProductGrid';
import { Cart } from '@/components/cashier/Cart';
import { Sidebar } from '@/components/layout/Sidebar';
import { useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { usePOS } from '@/context/POSContext';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

const Cashier = () => {
  const { cart } = usePOS();
  const [showCart, setShowCart] = useState(false);
  const isMobile = useIsMobile();

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <div className="ml-0 lg:ml-64 flex-1 flex flex-col lg:flex-row">
        <div className="flex-1 p-4 lg:p-6 pb-20 lg:pb-6">
          <div className="mb-4 lg:mb-6">
            <h1 className="text-xl lg:text-2xl font-bold text-foreground">Kasir</h1>
            <p className="text-sm text-muted-foreground">Pilih produk untuk menambahkan ke keranjang</p>
          </div>
          <ProductGrid />
        </div>

        {/* Mobile cart toggle */}
        {isMobile ? (
          <>
            <button
              onClick={() => setShowCart(!showCart)}
              className="fixed bottom-4 right-4 z-50 w-14 h-14 rounded-full gradient-primary text-primary-foreground flex items-center justify-center shadow-lg lg:hidden"
            >
              <ShoppingCart className="w-6 h-6" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </button>
            {showCart && (
              <div className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden" onClick={() => setShowCart(false)}>
                <div className="absolute bottom-0 left-0 right-0 max-h-[80vh] bg-card rounded-t-2xl shadow-2xl" onClick={e => e.stopPropagation()}>
                  <div className="w-12 h-1.5 bg-muted-foreground/30 rounded-full mx-auto my-3" />
                  <Cart />
                </div>
              </div>
            )}
          </>
        ) : (
          <Cart />
        )}
      </div>
    </div>
  );
};

export default Cashier;
