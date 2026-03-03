import { usePOS } from '@/context/POSContext';
import { formatCurrency, formatDateTime } from '@/lib/formatters';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Banknote, QrCode, ArrowUpRight } from 'lucide-react';

const paymentIcons = {
  cash: Banknote,
  card: CreditCard,
  qris: QrCode,
  transfer: ArrowUpRight,
};

const paymentLabels = {
  cash: 'Tunai',
  card: 'Kartu',
  qris: 'QRIS',
  transfer: 'Transfer',
};

export const RecentTransactions = () => {
  const { transactions } = usePOS();
  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="bg-card rounded-xl border border-border/50 shadow-sm animate-slide-up">
      <div className="p-6 border-b border-border/50">
        <h3 className="text-lg font-semibold text-foreground">Transaksi Terbaru</h3>
      </div>
      <div className="divide-y divide-border/50">
        {recentTransactions.map((transaction) => {
          const PaymentIcon = paymentIcons[transaction.paymentMethod];
          return (
            <div key={transaction.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <PaymentIcon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">{transaction.id}</p>
                  <p className="text-sm text-muted-foreground">{formatDateTime(new Date(transaction.createdAt))}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-foreground">{formatCurrency(transaction.total)}</p>
                <Badge variant="secondary" className="mt-1">
                  {paymentLabels[transaction.paymentMethod]}
                </Badge>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
