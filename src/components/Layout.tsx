import React from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { ScrollArea } from './ui/scroll-area';
import { Menu, X } from 'lucide-react';
import { Button } from './ui/button';
import { AppSidebar } from './AppSidebar';
import Header from './Header';
import { SidebarProvider } from './ui/sidebar';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  return (
    <SidebarProvider>
      <div className="relative flex h-screen w-full overflow-hidden bg-background">
        {/* Slide-in Sidebar (Mobile Only) */}
        {isMobile && (
          <div
            className={`fixed top-0 left-0 z-50 h-full w-[260px] bg-card shadow-lg transition-transform duration-300 ease-in-out ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            <div className="flex justify-end p-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="h-full overflow-y-auto">
  <AppSidebar />
</div>
          </div>
        )}

        {/* Sidebar (Desktop) */}
        {!isMobile && (
          <div className="hidden md:block h-full">
            <AppSidebar />
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header
            isMobile={isMobile}
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          />
          <main className="flex-1 overflow-auto">
            <div className="p-4 sm:p-6 md:p-8">{children}</div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};
