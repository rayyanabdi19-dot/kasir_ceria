import { useState, useMemo } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { usePOS } from '@/context/POSContext';
import { formatCurrency } from '@/lib/formatters';
import { StatCard } from '@/components/dashboard/StatCard';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { CalendarIcon, DollarSign, ShoppingCart, TrendingUp, Package } from 'lucide-react';
import { format, startOfDay, endOfDay, startOfMonth, endOfMonth, subDays, eachDayOfInterval } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';

const COLORS = ['hsl(173, 58%, 39%)', 'hsl(142, 71%, 45%)', 'hsl(38, 92%, 50%)', 'hsl(262, 83%, 58%)'];

const Reports = () => {
  const { transactions, products } = usePOS();
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: subDays(new Date(), 7),
    to: new Date(),
  });

  // Filter transactions by date range
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const date = new Date(t.createdAt);
      return date >= startOfDay(dateRange.from) && date <= endOfDay(dateRange.to);
    });
  }, [transactions, dateRange]);

  // Calculate stats
  const stats = useMemo(() => {
    const totalRevenue = filteredTransactions.reduce((sum, t) => sum + t.total, 0);
    const totalTransactions = filteredTransactions.length;
    const totalItems = filteredTransactions.reduce((sum, t) => 
      sum + t.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
    );
    const averageTransaction = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

    return { totalRevenue, totalTransactions, totalItems, averageTransaction };
  }, [filteredTransactions]);

  // Daily revenue chart data
  const dailyData = useMemo(() => {
    const days = eachDayOfInterval({ start: dateRange.from, end: dateRange.to });
    return days.map(day => {
      const dayTransactions = filteredTransactions.filter(t => {
        const date = new Date(t.createdAt);
        return date >= startOfDay(day) && date <= endOfDay(day);
      });
      const revenue = dayTransactions.reduce((sum, t) => sum + t.total, 0);
      return {
        date: format(day, 'dd MMM', { locale: id }),
        revenue,
        transactions: dayTransactions.length,
      };
    });
  }, [filteredTransactions, dateRange]);

  // Payment method breakdown
  const paymentData = useMemo(() => {
    const methods: Record<string, number> = { cash: 0, card: 0, qris: 0, transfer: 0 };
    filteredTransactions.forEach(t => {
      methods[t.paymentMethod] += t.total;
    });
    return [
      { name: 'Tunai', value: methods.cash },
      { name: 'Kartu', value: methods.card },
      { name: 'QRIS', value: methods.qris },
      { name: 'Transfer', value: methods.transfer },
    ].filter(item => item.value > 0);
  }, [filteredTransactions]);

  // Top selling products
  const topProducts = useMemo(() => {
    const productSales: Record<string, { name: string; quantity: number; revenue: number }> = {};
    filteredTransactions.forEach(t => {
      t.items.forEach(item => {
        if (!productSales[item.product.id]) {
          productSales[item.product.id] = { name: item.product.name, quantity: 0, revenue: 0 };
        }
        productSales[item.product.id].quantity += item.quantity;
        productSales[item.product.id].revenue += item.product.price * item.quantity;
      });
    });
    return Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [filteredTransactions]);

  return (
    <MainLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Laporan</h1>
          <p className="text-muted-foreground mt-1">Analisis penjualan dan performa bisnis</p>
        </div>

        {/* Date Range Picker */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className={cn('justify-start text-left font-normal')}>
              <CalendarIcon className="mr-2 h-4 w-4" />
              {format(dateRange.from, 'dd MMM yyyy', { locale: id })} - {format(dateRange.to, 'dd MMM yyyy', { locale: id })}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar
              mode="range"
              selected={{ from: dateRange.from, to: dateRange.to }}
              onSelect={(range) => {
                if (range?.from && range?.to) {
                  setDateRange({ from: range.from, to: range.to });
                }
              }}
              numberOfMonths={2}
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Pendapatan"
          value={formatCurrency(stats.totalRevenue)}
          icon={DollarSign}
          iconColor="bg-success/10 text-success"
        />
        <StatCard
          title="Total Transaksi"
          value={stats.totalTransactions.toString()}
          icon={ShoppingCart}
          iconColor="bg-primary/10 text-primary"
        />
        <StatCard
          title="Total Item Terjual"
          value={stats.totalItems.toString()}
          icon={Package}
          iconColor="bg-warning/10 text-warning"
        />
        <StatCard
          title="Rata-rata Transaksi"
          value={formatCurrency(stats.averageTransaction)}
          icon={TrendingUp}
          iconColor="bg-chart-4/10 text-chart-4"
        />
      </div>

      {/* Charts */}
      <Tabs defaultValue="revenue" className="space-y-6">
        <TabsList>
          <TabsTrigger value="revenue">Pendapatan Harian</TabsTrigger>
          <TabsTrigger value="payment">Metode Pembayaran</TabsTrigger>
          <TabsTrigger value="products">Produk Terlaris</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue">
          <div className="bg-card rounded-xl border border-border/50 p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Pendapatan Harian</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number) => [formatCurrency(value), 'Pendapatan']}
                  />
                  <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="payment">
          <div className="bg-card rounded-xl border border-border/50 p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Metode Pembayaran</h3>
            <div className="h-80 flex items-center justify-center">
              {paymentData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    >
                      {paymentData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => [formatCurrency(value), 'Total']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-muted-foreground">Tidak ada data untuk periode ini</p>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="products">
          <div className="bg-card rounded-xl border border-border/50 p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Produk Terlaris</h3>
            {topProducts.length > 0 ? (
              <div className="space-y-4">
                {topProducts.map((product, index) => (
                  <div key={product.name} className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{product.name}</p>
                      <p className="text-sm text-muted-foreground">{product.quantity} terjual</p>
                    </div>
                    <p className="font-semibold text-foreground">{formatCurrency(product.revenue)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">Tidak ada data untuk periode ini</p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </MainLayout>
  );
};

export default Reports;
