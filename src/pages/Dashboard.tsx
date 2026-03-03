import { MainLayout } from '@/components/layout/MainLayout';
import { StatCard } from '@/components/dashboard/StatCard';
import { RecentTransactions } from '@/components/dashboard/RecentTransactions';
import { LowStockAlert } from '@/components/dashboard/LowStockAlert';
import { usePOS } from '@/context/POSContext';
import { formatCurrency } from '@/lib/formatters';
import { DollarSign, ShoppingCart, Package, TrendingUp } from 'lucide-react';

const Dashboard = () => {
  const { transactions, products } = usePOS();

  // Calculate today's stats
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const todayTransactions = transactions.filter(t => new Date(t.createdAt) >= today);
  const todayRevenue = todayTransactions.reduce((sum, t) => sum + t.total, 0);
  const totalProducts = products.length;
  const lowStockCount = products.filter(p => p.stock < 20).length;

  // Calculate yesterday's revenue for comparison
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayEnd = new Date(today);
  
  const yesterdayTransactions = transactions.filter(t => {
    const date = new Date(t.createdAt);
    return date >= yesterday && date < yesterdayEnd;
  });
  const yesterdayRevenue = yesterdayTransactions.reduce((sum, t) => sum + t.total, 0);

  const revenueChange = yesterdayRevenue > 0 
    ? ((todayRevenue - yesterdayRevenue) / yesterdayRevenue * 100).toFixed(1)
    : '0';

  return (
    <MainLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Selamat datang kembali! Berikut ringkasan hari ini.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Pendapatan Hari Ini"
          value={formatCurrency(todayRevenue)}
          change={`${Number(revenueChange) >= 0 ? '+' : ''}${revenueChange}% dari kemarin`}
          changeType={Number(revenueChange) >= 0 ? 'positive' : 'negative'}
          icon={DollarSign}
          iconColor="bg-success/10 text-success"
        />
        <StatCard
          title="Transaksi Hari Ini"
          value={todayTransactions.length.toString()}
          change={`${todayTransactions.length} transaksi selesai`}
          icon={ShoppingCart}
          iconColor="bg-primary/10 text-primary"
        />
        <StatCard
          title="Total Produk"
          value={totalProducts.toString()}
          change={`${lowStockCount} stok rendah`}
          changeType={lowStockCount > 0 ? 'negative' : 'neutral'}
          icon={Package}
          iconColor="bg-warning/10 text-warning"
        />
        <StatCard
          title="Rata-rata Transaksi"
          value={formatCurrency(todayTransactions.length > 0 ? todayRevenue / todayTransactions.length : 0)}
          icon={TrendingUp}
          iconColor="bg-chart-4/10 text-chart-4"
        />
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentTransactions />
        <LowStockAlert />
      </div>
    </MainLayout>
  );
};

export default Dashboard;
