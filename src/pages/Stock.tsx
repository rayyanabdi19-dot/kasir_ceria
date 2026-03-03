import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { usePOS } from '@/context/POSContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Search, Plus, Minus, Package } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const Stock = () => {
  const { products, updateStock } = usePOS();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [stockChange, setStockChange] = useState(0);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleStockUpdate = (type: 'add' | 'subtract') => {
    if (!selectedProduct || stockChange <= 0) return;

    const product = products.find(p => p.id === selectedProduct);
    if (!product) return;

    const change = type === 'add' ? stockChange : -stockChange;
    
    if (type === 'subtract' && product.stock < stockChange) {
      toast.error('Stok tidak mencukupi');
      return;
    }

    updateStock(selectedProduct, change);
    toast.success(`Stok ${product.name} berhasil ${type === 'add' ? 'ditambah' : 'dikurangi'}`);
    setStockChange(0);
    setIsDialogOpen(false);
    setSelectedProduct(null);
  };

  const getStockStatus = (stock: number) => {
    if (stock === 0) return { label: 'Habis', variant: 'destructive' as const };
    if (stock < 10) return { label: 'Kritis', variant: 'destructive' as const };
    if (stock < 20) return { label: 'Rendah', variant: 'secondary' as const };
    return { label: 'Cukup', variant: 'default' as const };
  };

  return (
    <MainLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">Kelola Stok</h1>
        <p className="text-muted-foreground mt-1">Tambah atau kurangi stok produk</p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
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

      {/* Stock Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredProducts.map((product) => {
          const status = getStockStatus(product.stock);
          return (
            <Dialog 
              key={product.id} 
              open={isDialogOpen && selectedProduct === product.id}
              onOpenChange={(open) => {
                setIsDialogOpen(open);
                if (!open) {
                  setSelectedProduct(null);
                  setStockChange(0);
                }
              }}
            >
              <DialogTrigger asChild>
                <button
                  onClick={() => setSelectedProduct(product.id)}
                  className={cn(
                    'bg-card rounded-xl p-4 border border-border/50 text-left transition-all hover:shadow-md hover:border-primary/50',
                    product.stock < 10 && 'border-destructive/50'
                  )}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                      <Package className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </div>
                  <h3 className="font-semibold text-foreground mb-1 line-clamp-2">{product.name}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{product.sku}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Stok:</span>
                    <span className={cn(
                      'text-2xl font-bold',
                      product.stock < 10 ? 'text-destructive' : 
                      product.stock < 20 ? 'text-warning' : 
                      'text-success'
                    )}>
                      {product.stock}
                    </span>
                  </div>
                </button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Update Stok - {product.name}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="text-center py-4">
                    <p className="text-sm text-muted-foreground mb-2">Stok Saat Ini</p>
                    <p className="text-4xl font-bold text-foreground">{product.stock}</p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Jumlah Perubahan</Label>
                    <Input
                      type="number"
                      value={stockChange}
                      onChange={(e) => setStockChange(Number(e.target.value))}
                      min={1}
                      placeholder="Masukkan jumlah"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      variant="outline"
                      className="h-12 text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
                      onClick={() => handleStockUpdate('subtract')}
                      disabled={stockChange <= 0}
                    >
                      <Minus className="w-4 h-4 mr-2" />
                      Kurangi Stok
                    </Button>
                    <Button
                      className="h-12 gradient-primary text-primary-foreground"
                      onClick={() => handleStockUpdate('add')}
                      disabled={stockChange <= 0}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Tambah Stok
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          );
        })}
      </div>
    </MainLayout>
  );
};

export default Stock;
