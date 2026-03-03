import { usePOS } from '@/context/POSContext';
import { formatCurrency } from '@/lib/formatters';
import { categories } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { Search, Package } from 'lucide-react';
import { Input } from '@/components/ui/input';

export const ProductGrid = () => {
  const { products, addToCart, cart } = usePOS();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const isInCart = (productId: string) => cart.some(item => item.product.id === productId);

  return (
    <div className="flex-1 flex flex-col">
      {/* Search */}
      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Cari produk..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedCategory(null)}
          className={cn(
            'px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors',
            !selectedCategory 
              ? 'bg-primary text-primary-foreground' 
              : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
          )}
        >
          Semua
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.name)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors',
              selectedCategory === category.name
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            )}
          >
            {category.name}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredProducts.map((product) => (
            <button
              key={product.id}
              onClick={() => product.stock > 0 && addToCart(product)}
              disabled={product.stock === 0}
              className={cn(
                'product-card text-left',
                isInCart(product.id) && 'product-card-selected',
                product.stock === 0 && 'opacity-50 cursor-not-allowed'
              )}
            >
              <div className="w-full aspect-square rounded-lg bg-muted flex items-center justify-center mb-3">
                <Package className="w-12 h-12 text-muted-foreground" />
              </div>
              <h3 className="font-medium text-foreground line-clamp-2 mb-1">{product.name}</h3>
              <p className="text-sm text-muted-foreground mb-2">{product.sku}</p>
              <div className="flex items-center justify-between">
                <p className="font-bold text-primary">{formatCurrency(product.price)}</p>
                <span className={cn(
                  'text-xs font-medium px-2 py-1 rounded-full',
                  product.stock > 20 ? 'bg-success/10 text-success' :
                  product.stock > 0 ? 'bg-warning/10 text-warning' :
                  'bg-destructive/10 text-destructive'
                )}>
                  {product.stock} stok
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
