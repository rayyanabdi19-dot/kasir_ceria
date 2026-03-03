import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { usePOS } from '@/context/POSContext';
import { formatCurrency, formatDateTime } from '@/lib/formatters';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Invoice } from '@/components/cashier/Invoice';
import { Search, Eye, CreditCard, Banknote, QrCode, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Transaction } from '@/types/pos';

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

const statusLabels = {
  completed: 'Selesai',
  pending: 'Menunggu',
  cancelled: 'Dibatalkan',
};

const Transactions = () => {
  const { transactions } = usePOS();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

  const filteredTransactions = transactions.filter(transaction =>
    transaction.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    transaction.customerName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <MainLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">Riwayat Transaksi</h1>
        <p className="text-muted-foreground mt-1">Lihat semua transaksi yang telah dilakukan</p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Cari transaksi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-card rounded-xl border border-border/50 shadow-sm overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID Transaksi</th>
              <th>Tanggal</th>
              <th>Pelanggan</th>
              <th>Item</th>
              <th>Pembayaran</th>
              <th>Total</th>
              <th>Status</th>
              <th className="text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.map((transaction) => {
              const PaymentIcon = paymentIcons[transaction.paymentMethod];
              return (
                <tr key={transaction.id}>
                  <td className="font-medium text-foreground">{transaction.id}</td>
                  <td className="text-muted-foreground">{formatDateTime(new Date(transaction.createdAt))}</td>
                  <td className="text-muted-foreground">{transaction.customerName || '-'}</td>
                  <td>
                    <Badge variant="secondary">
                      {transaction.items.reduce((sum, item) => sum + item.quantity, 0)} item
                    </Badge>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <PaymentIcon className="w-4 h-4 text-muted-foreground" />
                      <span>{paymentLabels[transaction.paymentMethod]}</span>
                    </div>
                  </td>
                  <td className="font-semibold text-foreground">{formatCurrency(transaction.total)}</td>
                  <td>
                    <Badge variant={transaction.status === 'completed' ? 'default' : transaction.status === 'pending' ? 'secondary' : 'destructive'}>
                      {statusLabels[transaction.status]}
                    </Badge>
                  </td>
                  <td className="text-right">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setSelectedTransaction(transaction)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>Detail Transaksi</DialogTitle>
                        </DialogHeader>
                        <Invoice transaction={transaction} />
                      </DialogContent>
                    </Dialog>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </MainLayout>
  );
};

export default Transactions;
