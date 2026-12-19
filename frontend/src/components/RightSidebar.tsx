import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Bell, Clock, User, MoreVertical, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";

interface UserData {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
}

interface RightSidebarProps {
  onClose?: () => void;
}

export const RightSidebar = ({ onClose }: RightSidebarProps) => {
  const [userData, setUserData] = useState<UserData | null>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    // Get user data from localStorage
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setUserData(user);
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const getUserInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };
  return (
    <aside className="w-80 bg-card border-l border-border p-6 space-y-6 h-full overflow-y-auto">
      {/* Profile Section */}
      <div className="mb-6">
        {/* Header with title and menu */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-pte-gray-dark">Your Profile</h2>
          <div className="flex items-center gap-2">
            <MoreVertical className="h-5 w-5 text-pte-gray-medium" />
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
        </div>
        
        {/* Profile Circle with Progress Ring */}
        <div className="flex flex-col items-center mb-4">
          <div className="relative mb-4">
            {/* Progress Ring */}
            <div className="w-24 h-24 rounded-full border-4 border-gray-200 flex items-center justify-center">
              <div className="w-20 h-20 rounded-full border-4 border-pte-teal border-r-transparent transform -rotate-45 flex items-center justify-center">
                <Avatar className="h-16 w-16 bg-white">
                  <AvatarFallback className="bg-white text-pte-teal font-semibold">
                    {userData ? getUserInitials(userData.name) : <User className="h-8 w-8 text-pte-gray-dark" />}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>
          </div>
          
          {/* Greeting and Message */}
          <div className="text-center">
            <h3 className="font-semibold text-pte-gray-dark text-lg mb-2">
              {getGreeting()} {userData ? userData.name.split(' ')[0] : 'Student'}
            </h3>
            <p className="text-sm text-pte-gray-medium leading-relaxed">
              Continue Your Journey And Achieve Your Target
            </p>
            {userData && (
              <p className="text-xs text-pte-gray-medium mt-1">
                {userData.email} • {userData.role}
              </p>
            )}
          </div>
        </div>
        
        {/* Notification Bell */}
        <div className="flex justify-center">
          <div className="w-12 h-12 rounded-full bg-pte-teal flex items-center justify-center">
            <Bell className="h-6 w-6 text-white" />
          </div>
        </div>
      </div>

      {/* Study Reports */}
      <div className="bg-background rounded-xl p-4">
        <h4 className="font-semibold text-pte-gray-dark mb-4">Study Reports</h4>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-pte-teal mb-1">20</div>
            <div className="text-xs text-pte-gray-medium">Writing</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-pte-teal mb-1">25</div>
            <div className="text-xs text-pte-gray-medium">Today Practiced</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-pte-teal mb-1">250</div>
            <div className="text-xs text-pte-gray-medium">Total Practiced</div>
          </div>
        </div>
      </div>

      {/* Upcoming Classes */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-semibold text-pte-gray-dark">Upcoming Classes</h4>
          <button className="text-pte-teal text-sm font-medium">See All</button>
        </div>
        
        <div className="text-xs text-pte-gray-medium mb-3">
          Timezone - Karachi GMT +05:00
        </div>

        <div className="space-y-3">
          <div className="flex items-start gap-3 p-3 bg-background rounded-lg">
            <div className="text-center">
              <div className="text-sm font-bold text-pte-gray-dark">Jul</div>
              <div className="text-lg font-bold text-pte-teal">14</div>
            </div>
            <div className="flex-1">
              <h5 className="font-medium text-pte-gray-dark text-sm">
                Read Aloud, Repeat Sentence & ASQ
              </h5>
              <div className="flex items-center gap-2 mt-1">
                <Clock className="h-3 w-3 text-pte-gray-medium" />
                <span className="text-xs text-pte-gray-medium">Monday 06:00-07:30</span>
              </div>
            </div>
            <Button variant="pte-course" size="sm">Buy Course</Button>
          </div>

          <div className="flex items-start gap-3 p-3 bg-background rounded-lg">
            <div className="text-center">
              <div className="text-sm font-bold text-pte-gray-dark">Jul</div>
              <div className="text-lg font-bold text-pte-teal">15</div>
            </div>
            <div className="flex-1">
              <h5 className="font-medium text-pte-gray-dark text-sm">
                Speaking Practice Session
              </h5>
              <div className="flex items-center gap-2 mt-1">
                <Clock className="h-3 w-3 text-pte-gray-medium" />
                <span className="text-xs text-pte-gray-medium">Monday 06:00-07:30</span>
              </div>
            </div>
            <Button variant="pte-course" size="sm">Buy Course</Button>
          </div>
        </div>
      </div>
    </aside>
  );
};