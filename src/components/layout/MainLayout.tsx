import { Sidebar } from './Sidebar';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="ml-0 lg:ml-64 min-h-screen">
        <div className="p-4 pt-16 lg:pt-8 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
};
