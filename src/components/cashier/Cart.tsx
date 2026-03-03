import { useState, useEffect } from 'react';
import { usePOS } from '@/context/POSContext';
import { formatCurrency } from '@/lib/formatters';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Minus, Plus, Trash2, CreditCard, Banknote, QrCode, ArrowUpRight } from 'lucide-react';
import { Transaction } from '@/types/pos';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Invoice } from './Invoice';

const paymentMethods: { value: Transaction['paymentMethod']; label: string; icon: React.ElementType }[] = [
  { value: 'cash', label: 'Tunai', icon: Banknote },
  { value: 'qris', label: 'QRIS', icon: QrCode },
  { value: 'card', label: 'Kartu', icon: CreditCard },
  { value: 'transfer', label: 'Transfer', icon: ArrowUpRight },
];

export const Cart = () => {
  const { cart, updateCartQuantity, removeFromCart, clearCart, createTransaction } = usePOS();
  const [selectedPayment, setSelectedPayment] = useState<Transaction['paymentMethod']>('cash');
  const [discount, setDiscount] = useState(0);
  const [customerName, setCustomerName] = useState('');
  const [completedTransaction, setCompletedTransaction] = useState<Transaction | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);
  const [showQrisModal, setShowQrisModal] = useState(false);
  const [qrisImage, setQrisImage] = useState<string>('');

  useEffect(() => {
    const saved = localStorage.getItem('pos_settings');
    if (saved) {
      const s = JSON.parse(saved);
      if (s.payment?.qris?.qrisImage) {
        setQrisImage(s.payment.qris.qrisImage);
      }
    }
  }, []);

  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const tax = Math.round(subtotal * 0.1);
  const total = subtotal + tax - discount;

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const transaction = createTransaction(selectedPayment, discount, customerName || undefined);
    setCompletedTransaction(transaction);
    setShowInvoice(true);
    setDiscount(0);
    setCustomerName('');
  };

  return (
    <div className="w-full lg:w-96 bg-card border-t lg:border-t-0 lg:border-l border-border flex flex-col h-full max-h-[60vh] lg:max-h-full">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Keranjang</h2>
          {cart.length > 0 && (
            <Button variant="ghost" size="sm" onClick={clearCart} className="text-destructive hover:text-destructive">
              <Trash2 className="w-4 h-4 mr-1" />
              Hapus
            </Button>
          )}
        </div>
      </div>

      {/* Cart Items */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {cart.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>Keranjang kosong</p>
            <p className="text-sm mt-1">Pilih produk untuk memulai</p>
          </div>
        ) : (
          cart.map((item) => (
            <div key={item.product.id} className="bg-muted/50 rounded-lg p-3 animate-scale-in">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h4 className="font-medium text-foreground line-clamp-1">{item.product.name}</h4>
                  <p className="text-sm text-muted-foreground">{formatCurrency(item.product.price)}</p>
                </div>
                <button
                  onClick={() => removeFromCart(item.product.id)}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="w-8 text-center font-medium">{item.quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                    disabled={item.quantity >= item.product.stock}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <p className="font-semibold text-foreground">
                  {formatCurrency(item.product.price * item.quantity)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Checkout Section */}
      <div className="border-t border-border p-4 space-y-4">
        {/* Customer Name */}
        <Input
          placeholder="Nama Pelanggan (opsional)"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
        />

        {/* Discount */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Diskon:</span>
          <Input
            type="number"
            value={discount}
            onChange={(e) => setDiscount(Number(e.target.value))}
            className="w-32"
          />
        </div>

        {/* Payment Methods */}
        <div className="grid grid-cols-4 gap-2">
          {paymentMethods.map((method) => (
            <button
              key={method.value}
              onClick={() => setSelectedPayment(method.value)}
              className={cn(
                'flex flex-col items-center gap-1 p-3 rounded-lg border transition-all',
                selectedPayment === method.value
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border text-muted-foreground hover:border-primary/50'
              )}
            >
              <method.icon className="w-5 h-5" />
              <span className="text-xs font-medium">{method.label}</span>
            </button>
          ))}
        </div>

        {/* Summary */}
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-medium">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Pajak (10%)</span>
            <span className="font-medium">{formatCurrency(tax)}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-success">
              <span>Diskon</span>
              <span className="font-medium">-{formatCurrency(discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
            <span>Total</span>
            <span className="text-primary">{formatCurrency(total)}</span>
          </div>
        </div>

        {/* Checkout Button */}
        <Button
          className="w-full gradient-primary text-primary-foreground font-semibold h-12"
          disabled={cart.length === 0}
          onClick={() => {
            if (selectedPayment === 'qris' && qrisImage) {
              setShowQrisModal(true);
            } else {
              handleCheckout();
            }
          }}
        >
          Bayar Sekarang
        </Button>

        {/* QRIS Modal */}
        <Dialog open={showQrisModal} onOpenChange={setShowQrisModal}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle className="text-center">Scan QRIS</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col items-center gap-4">
              <img src={qrisImage} alt="QRIS" className="w-64 rounded-lg border border-border" />
              <p className="text-sm text-muted-foreground text-center">
                Scan QR Code di atas menggunakan aplikasi e-wallet atau mobile banking
              </p>
              <p className="text-lg font-bold text-primary">{formatCurrency(total)}</p>
              <Button
                className="w-full gradient-primary text-primary-foreground"
                onClick={() => {
                  setShowQrisModal(false);
                  handleCheckout();
                }}
              >
                Konfirmasi Pembayaran
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Invoice Modal */}
        <Dialog open={showInvoice} onOpenChange={setShowInvoice}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Invoice</DialogTitle>
            </DialogHeader>
            {completedTransaction && <Invoice transaction={completedTransaction} />}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};
