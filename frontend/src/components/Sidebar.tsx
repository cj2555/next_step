import { 
  Home, 
  BookOpen, 
  GraduationCap, 
  FileText, 
  Users, 
  Book, 
  Crown, 
  HelpCircle, 
  Phone, 
  Settings, 
  LogOut,
  X
} from "lucide-react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";

const getUserRole = () => {
  const userData = localStorage.getItem('user');
  if (userData) {
    try {
      const user = JSON.parse(userData);
      return user.role;
    } catch (error) {
      return 'student'; // default fallback
    }
  }
  return 'student'; // default fallback
};

const settingsItems = [
  { icon: Settings, label: "Settings", path: "/settings" },
  { icon: LogOut, label: "Logout", destructive: true },
];

interface SidebarProps {
  onClose?: () => void;
}

export const Sidebar = ({ onClose }: SidebarProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();

  const userRole = getUserRole();
  const teacherStudentLabel = userRole === 'teacher' ? 'My Students' : 'My Teachers';

  // Create dynamic navigation items
  const navigationItems = [
    { icon: Home, label: "Dashboard", path: "/dashboard" },
    { icon: BookOpen, label: "My Courses", path: "/my-courses" },
    { icon: GraduationCap, label: "Study Centre", path: "/study-centre" },
    { icon: FileText, label: "Mock Tests", path: "/mock-tests" },
    { icon: Users, label: teacherStudentLabel, path: "/teacher-student" },
    { icon: Book, label: "Vocab Books", path: "/vocab-books" },
    { icon: Crown, label: "Upgrade", path: "/vip-centre" },
    { icon: HelpCircle, label: "Help (Q&A)", path: "https://nextsteppte.com/faqs/", external: true },
    { icon: Phone, label: "Contact Us", path: "https://nextsteppte.com/contact-us/", external: true },
  ];

  const handleLogout = () => {
    // Clear authentication data from localStorage
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
    
    // Redirect to auth page
    navigate('/auth');
  };

  return (
    <aside className="w-64 bg-card border-r border-border h-full flex flex-col">
      <div className="w-full p-3 flex items-center justify-between">
        <img 
          src="/assets/logo/dashboard_logo.png" 
          alt="Dashboard Logo" 
          className="h-auto"
        />
        {isMobile && onClose && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="p-1"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
      <div className="p-6">
        <h2 className="text-sm font-semibold text-pte-gray-medium mb-4">OVERVIEW</h2>
        <nav className="space-y-2">
          {navigationItems.map((item, index) => (
            item.external ? (
              <a
                key={index}
                href={item.path}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-pte-gray-medium hover:bg-pte-gray-light hover:text-pte-gray-dark"
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </a>
            ) : (
              <Link
                key={index}
                to={item.path}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  location.pathname === item.path
                    ? "bg-[#04656D] text-white" 
                    : "text-pte-gray-medium hover:bg-pte-gray-light hover:text-pte-gray-dark"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            )
          ))}
        </nav>
      </div>
      
      <div className="mt-auto p-6">
        <h2 className="text-sm font-semibold text-pte-gray-medium mb-4">SETTINGS</h2>
        <nav className="space-y-2">
          {settingsItems.map((item, index) => (
            item.label === "Logout" ? (
              <button
                key={index}
                onClick={handleLogout}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors w-full text-left",
                  item.destructive 
                    ? "text-destructive hover:bg-destructive/10" 
                    : "text-pte-gray-medium hover:bg-pte-gray-light hover:text-pte-gray-dark"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </button>
            ) : (
              <Link
                key={index}
                to={item.path}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  location.pathname === item.path
                    ? "bg-[#04656D] text-white" 
                    : "text-pte-gray-medium hover:bg-pte-gray-light hover:text-pte-gray-dark"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            )
          ))}
        </nav>
      </div>
    </aside>
  );
};