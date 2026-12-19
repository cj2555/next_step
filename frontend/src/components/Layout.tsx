import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { RightSidebar } from "@/components/RightSidebar";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(false);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);
  const isMobile = useIsMobile();

  const toggleLeftSidebar = () => {
    setIsLeftSidebarOpen(!isLeftSidebarOpen);
    if (isRightSidebarOpen) setIsRightSidebarOpen(false);
  };

  const toggleRightSidebar = () => {
    setIsRightSidebarOpen(!isRightSidebarOpen);
    if (isLeftSidebarOpen) setIsLeftSidebarOpen(false);
  };

  const closeSidebars = () => {
    setIsLeftSidebarOpen(false);
    setIsRightSidebarOpen(false);
  };

  return (
    <div className="h-screen bg-background flex overflow-hidden">
      {/* Left Sidebar */}
      {isMobile && isLeftSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={closeSidebars}
        />
      )}
      <div className={`
        ${isMobile 
          ? `fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 ease-in-out ${
              isLeftSidebarOpen ? 'translate-x-0' : '-translate-x-full'
            }` 
          : 'relative'
        }
      `}>
        <Sidebar onClose={closeSidebars} />
      </div>
      
      {/* Main Content */}
      <main className="flex-1 p-6 overflow-y-auto relative">
        <Header />
        
        {/* Mobile Toggle Buttons */}
        {isMobile && (
          <div className="flex justify-between items-center mb-4">
            <Button
              variant="outline"
              size="sm"
              onClick={toggleLeftSidebar}
              className="flex items-center gap-2"
            >
              <Menu className="h-4 w-4" />
              Menu
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={toggleRightSidebar}
              className="flex items-center gap-2"
            >
              Profile
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        )}

        <div className="w-full">
          {children}
        </div>
      </main>
      
      {/* Right Sidebar */}
      {isMobile && isRightSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={closeSidebars}
        />
      )}
      <div className={`
        ${isMobile 
          ? `fixed inset-y-0 right-0 z-50 transform transition-transform duration-300 ease-in-out ${
              isRightSidebarOpen ? 'translate-x-0' : 'translate-x-full'
            }` 
          : 'relative'
        }
      `}>
        <RightSidebar onClose={closeSidebars} />
      </div>
    </div>
  );
};
