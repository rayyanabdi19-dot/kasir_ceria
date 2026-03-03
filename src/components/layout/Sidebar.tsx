import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Boxes, 
  History, 
  BarChart3,
  Settings,
  Receipt,
  Menu,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: ShoppingCart, label: 'Kasir', path: '/cashier' },
  { icon: Package, label: 'Produk', path: '/products' },
  { icon: Boxes, label: 'Stok', path: '/stock' },
  { icon: History, label: 'Riwayat', path: '/transactions' },
  { icon: BarChart3, label: 'Laporan', path: '/reports' },
];

export const Sidebar = () => {
  const location = useLocation();
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);

  if (isMobile) {
    return (
      <>
        <button
          onClick={() => setOpen(true)}
          className="fixed top-4 left-4 z-50 w-10 h-10 rounded-lg bg-card border border-border flex items-center justify-center shadow-md"
        >
          <Menu className="w-5 h-5 text-foreground" />
        </button>

        {open && (
          <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm" onClick={() => setOpen(false)}>
            <aside
              className="fixed left-0 top-0 h-screen w-64 bg-sidebar flex flex-col z-50 animate-in slide-in-from-left"
              style={{ background: 'var(--gradient-sidebar)' }}
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-sidebar-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                    <Receipt className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <div>
                    <h1 className="text-lg font-bold text-sidebar-foreground">KasirPro</h1>
                    <p className="text-xs text-sidebar-foreground/60">Point of Sale</p>
                  </div>
                </div>
                <button onClick={() => setOpen(false)} className="text-sidebar-foreground/60">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex-1 p-4 space-y-1">
                {menuItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setOpen(false)}
                      className={cn('sidebar-link', isActive && 'sidebar-link-active')}
                    >
                      <item.icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="p-4 border-t border-sidebar-border">
                <Link to="/settings" onClick={() => setOpen(false)} className="sidebar-link">
                  <Settings className="w-5 h-5" />
                  <span>Pengaturan</span>
                </Link>
              </div>
            </aside>
          </div>
        )}
      </>
    );
  }

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-sidebar flex flex-col z-50" style={{ background: 'var(--gradient-sidebar)' }}>
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
            <Receipt className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-sidebar-foreground">KasirPro</h1>
            <p className="text-xs text-sidebar-foreground/60">Point of Sale</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn('sidebar-link', isActive && 'sidebar-link-active')}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <Link to="/settings" className="sidebar-link">
          <Settings className="w-5 h-5" />
          <span>Pengaturan</span>
        </Link>
      </div>
    </aside>
  );
};
