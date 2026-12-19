import { Search, Filter, MoreVertical, User, Bell } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState, useEffect } from "react";
import SearchDropdown from "./SearchDropdown";
import NotificationDropdown from "./NotificationDropdown";
import { apiClient } from "@/utils/apiClient";

export const Header = () => {
  const [userData, setUserData] = useState<any>(null);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) {
      setUserData(JSON.parse(user));
    }
    fetchUnreadCount();
  }, []);

  const fetchUnreadCount = async () => {
    try {
      const response = await apiClient.get<{ data: { unread_count: number } }>('/notifications/unread-count');
      console.log('Header unread count API response:', response);
      if (response.data && response.data.data && typeof response.data.data.unread_count === 'number') {
        setUnreadCount(response.data.data.unread_count);
        console.log('Header set unread count:', response.data.data.unread_count);
      }
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const handleSearchClick = () => {
    setShowSearchDropdown(true);
    setShowNotificationDropdown(false);
  };

  const handleNotificationClick = () => {
    setShowNotificationDropdown(true);
    setShowSearchDropdown(false);
  };

  const handleCloseDropdowns = () => {
    setShowSearchDropdown(false);
    setShowNotificationDropdown(false);
  };

  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-pte-teal rounded-lg flex items-center justify-center">
            <div className="w-4 h-4 bg-white rounded-sm"></div>
          </div>
          <span className="font-bold text-lg text-pte-gray-dark">NEXT STEP PTE</span>
        </div>
      </div>
      
      <div className="flex-1 max-w-lg mx-8">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-pte-gray-medium" />
          <Input 
            placeholder="Search your course here..." 
            className="pl-10 bg-background border-pte-gray-light cursor-pointer"
            onClick={handleSearchClick}
            readOnly
          />
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <Filter className="h-5 w-5 text-pte-gray-medium cursor-pointer" />
        
        {/* Notification Button */}
        <div className="relative">
          <button
            onClick={handleNotificationClick}
            className="relative p-2 hover:bg-gray-100 rounded-lg"
          >
            <Bell className="h-5 w-5 text-pte-gray-medium" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-pte-gray-dark">
            {userData ? `${userData.first_name || userData.name || 'User'}` : 'Your Profile'}
          </span>
          <Avatar className="h-8 w-8">
            <AvatarFallback>
              {userData ? (userData.first_name?.[0] || userData.name?.[0] || 'U') : <User className="h-4 w-4 text-black" />}
            </AvatarFallback>
          </Avatar>
        </div>
        
        <MoreVertical className="h-5 w-5 text-pte-gray-medium cursor-pointer" />
      </div>

      {/* Search Dropdown */}
      {showSearchDropdown && (
        <SearchDropdown
          isOpen={showSearchDropdown}
          onClose={handleCloseDropdowns}
        />
      )}

      {/* Notification Dropdown */}
      {showNotificationDropdown && (
        <NotificationDropdown
          isOpen={showNotificationDropdown}
          onClose={handleCloseDropdowns}
        />
      )}
    </div>
  );
};