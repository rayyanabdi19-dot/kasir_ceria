import { Transaction } from '@/types/pos';
import { formatCurrency, formatDateTime } from '@/lib/formatters';
import { Button } from '@/components/ui/button';
import { Printer, Download } from 'lucide-react';
import { useRef } from 'react';

interface InvoiceProps {
  transaction: Transaction;
}

const paymentLabels = {
  cash: 'Tunai',
  card: 'Kartu Debit/Kredit',
  qris: 'QRIS',
  transfer: 'Transfer Bank',
};

export const Invoice: React.FC<InvoiceProps> = ({ transaction }) => {
  const invoiceRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const printContent = invoiceRef.current;
    if (!printContent) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice ${transaction.id}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: 'Plus Jakarta Sans', sans-serif; 
              padding: 20px;
              color: #1f2937;
            }
            .invoice { max-width: 400px; margin: 0 auto; }
            .header { text-align: center; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 2px dashed #e5e7eb; }
            .logo { font-size: 24px; font-weight: 700; color: #0d9488; }
            .subtitle { font-size: 12px; color: #6b7280; margin-top: 4px; }
            .info { margin-bottom: 16px; font-size: 12px; color: #6b7280; }
            .info-row { display: flex; justify-content: space-between; margin-bottom: 4px; }
            .items { margin-bottom: 16px; }
            .item { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f3f4f6; }
            .item-name { font-weight: 500; }
            .item-qty { color: #6b7280; font-size: 12px; }
            .summary { padding-top: 16px; border-top: 2px dashed #e5e7eb; }
            .summary-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
            .total-row { font-size: 18px; font-weight: 700; color: #0d9488; padding-top: 8px; border-top: 1px solid #e5e7eb; margin-top: 8px; }
            .footer { text-align: center; margin-top: 24px; padding-top: 16px; border-top: 2px dashed #e5e7eb; }
            .footer p { font-size: 12px; color: #6b7280; margin-bottom: 4px; }
            .thanks { font-weight: 600; color: #1f2937; }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div>
      <div ref={invoiceRef} className="invoice-container bg-card p-6 rounded-lg">
        {/* Header */}
        <div className="text-center mb-6 pb-4 border-b-2 border-dashed border-border">
          <h1 className="text-2xl font-bold text-primary">KasirPro</h1>
          <p className="text-sm text-muted-foreground mt-1">Point of Sale System</p>
        </div>

        {/* Transaction Info */}
        <div className="mb-4 text-sm text-muted-foreground space-y-1">
          <div className="flex justify-between">
            <span>No. Transaksi:</span>
            <span className="font-medium text-foreground">{transaction.id}</span>
          </div>
          <div className="flex justify-between">
            <span>Tanggal:</span>
            <span>{formatDateTime(new Date(transaction.createdAt))}</span>
          </div>
          <div className="flex justify-between">
            <span>Kasir:</span>
            <span>{transaction.cashierName}</span>
          </div>
          {transaction.customerName && (
            <div className="flex justify-between">
              <span>Pelanggan:</span>
              <span>{transaction.customerName}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Pembayaran:</span>
            <span>{paymentLabels[transaction.paymentMethod]}</span>
          </div>
        </div>

        {/* Items */}
        <div className="mb-4">
          <div className="border-t border-dashed border-border pt-4">
            {transaction.items.map((item, index) => (
              <div key={index} className="flex justify-between py-2 border-b border-border/50">
                <div>
                  <p className="font-medium text-foreground">{item.product.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.quantity} x {formatCurrency(item.product.price)}
                  </p>
                </div>
                <p className="font-medium text-foreground">
                  {formatCurrency(item.product.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="pt-4 border-t-2 border-dashed border-border space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-medium">{formatCurrency(transaction.subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Pajak (10%)</span>
            <span className="font-medium">{formatCurrency(transaction.tax)}</span>
          </div>
          {transaction.discount > 0 && (
            <div className="flex justify-between text-sm text-success">
              <span>Diskon</span>
              <span className="font-medium">-{formatCurrency(transaction.discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
            <span>Total</span>
            <span className="text-primary">{formatCurrency(transaction.total)}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 pt-4 border-t-2 border-dashed border-border">
          <p className="font-semibold text-foreground">Terima Kasih!</p>
          <p className="text-sm text-muted-foreground mt-1">Selamat berbelanja kembali</p>
        </div>
      </div>

      {/* Print Button */}
      <div className="flex gap-2 mt-4 no-print">
        <Button onClick={handlePrint} className="flex-1 gradient-primary text-primary-foreground">
          <Printer className="w-4 h-4 mr-2" />
          Cetak Invoice
        </Button>
      </div>
    </div>
  );
};
