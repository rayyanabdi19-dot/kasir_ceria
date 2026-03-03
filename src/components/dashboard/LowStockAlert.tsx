import { usePOS } from '@/context/POSContext';
import { AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export const LowStockAlert = () => {
  const { products } = usePOS();
  const lowStockProducts = products.filter(p => p.stock < 20).slice(0, 5);

  if (lowStockProducts.length === 0) {
    return (
      <div className="bg-card rounded-xl border border-border/50 shadow-sm p-6 animate-slide-up">
        <h3 className="text-lg font-semibold text-foreground mb-4">Stok Rendah</h3>
        <div className="text-center py-8 text-muted-foreground">
          <p>Semua stok dalam kondisi baik!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border/50 shadow-sm animate-slide-up">
      <div className="p-6 border-b border-border/50 flex items-center gap-2">
        <AlertTriangle className="w-5 h-5 text-warning" />
        <h3 className="text-lg font-semibold text-foreground">Stok Rendah</h3>
      </div>
      <div className="divide-y divide-border/50">
        {lowStockProducts.map((product) => (
          <div key={product.id} className="p-4 flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">{product.name}</p>
              <p className="text-sm text-muted-foreground">{product.sku}</p>
            </div>
            <Badge variant={product.stock < 10 ? 'destructive' : 'secondary'}>
              {product.stock} tersisa
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
};
