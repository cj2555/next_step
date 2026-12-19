import React, { useState, useEffect } from 'react';
import { Bell, X, Check, Trash2, MoreVertical } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '@/utils/apiClient';

interface Notification {
  id: number;
  type: 'general' | 'achievement' | 'reminder' | 'system';
  title: string;
  message: string;
  data?: any;
  is_read: boolean;
  read_at?: string;
  created_at: string;
  updated_at: string;
}

interface NotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
}

const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ isOpen, onClose }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
      fetchUnreadCount();
    }
  }, [isOpen]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get<{ data: Notification[] }>('/notifications');
      console.log('Notifications API response:', response);
      if (response.data && response.data.data && Array.isArray(response.data.data)) {
        setNotifications(response.data.data);
        console.log('Set notifications:', response.data.data);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await apiClient.get<{ data: { unread_count: number } }>('/notifications/unread-count');
      console.log('Unread count API response:', response);
      if (response.data && response.data.data && typeof response.data.data.unread_count === 'number') {
        setUnreadCount(response.data.data.unread_count);
        console.log('Set unread count:', response.data.data.unread_count);
      }
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      const response = await apiClient.put(`/notifications/${notificationId}/mark-as-read`);
      if (response.data) {
        setNotifications(prev => 
          prev.map(notification => 
            notification.id === notificationId 
              ? { ...notification, is_read: true, read_at: new Date().toISOString() }
              : notification
          )
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const response = await apiClient.put('/notifications/mark-all-as-read');
      if (response.data) {
        setNotifications(prev => 
          prev.map(notification => ({ 
            ...notification, 
            is_read: true, 
            read_at: new Date().toISOString() 
          }))
        );
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const handleDeleteNotification = async (notificationId: number) => {
    if (window.confirm('Are you sure you want to delete this notification?')) {
      try {
        const response = await apiClient.delete(`/notifications/${notificationId}`);
        if (response.data) {
          setNotifications(prev => prev.filter(n => n.id !== notificationId));
          const notification = notifications.find(n => n.id === notificationId);
          if (notification && !notification.is_read) {
            setUnreadCount(prev => Math.max(0, prev - 1));
          }
        }
      } catch (error) {
        console.error('Error deleting notification:', error);
      }
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'achievement':
        return '🏆';
      case 'reminder':
        return '⏰';
      case 'system':
        return '⚙️';
      default:
        return '📢';
    }
  };

  const getNotificationColor = (type: string, isRead: boolean) => {
    if (isRead) return 'bg-gray-50';
    
    switch (type) {
      case 'achievement':
        return 'bg-yellow-50 border-l-yellow-400';
      case 'reminder':
        return 'bg-blue-50 border-l-blue-400';
      case 'system':
        return 'bg-purple-50 border-l-purple-400';
      default:
        return 'bg-green-50 border-l-green-400';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else if (diffInHours < 168) { // 7 days
      return `${Math.floor(diffInHours / 24)}d ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const handleViewAllNotifications = () => {
    // Navigate to a notifications page if you have one, or show all notifications
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="absolute top-0 right-0 bg-white z-50 shadow-lg border border-gray-200 rounded-lg w-96">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center">
          <Bell className="h-5 w-5 text-pte-teal mr-2" />
          <span className="text-lg font-bold text-gray-900">Notifications</span>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 ml-2">
              {unreadCount}
            </span>
          )}
        </div>
        
        {notifications.length > 0 && unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="bg-pte-teal text-white px-3 py-1 rounded-full text-sm hover:bg-pte-teal-dark"
          >
            Mark all read
          </button>
        )}
      </div>

      {/* Notifications List */}
      <div className="max-h-96 overflow-y-auto">
        {loading ? (
          <div className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pte-teal mx-auto"></div>
            <div className="text-gray-500 mt-2">Loading notifications...</div>
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-6 text-center">
            <Bell size={48} className="text-gray-300 mx-auto mb-2" />
            <div className="text-gray-500 text-lg font-medium mb-1">No notifications</div>
            <div className="text-gray-400 text-sm">
              You're all caught up! We'll notify you when there's something new.
            </div>
          </div>
        ) : (
          <div>
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-4 border-l-4 ${getNotificationColor(notification.type, notification.is_read)}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <span className="text-2xl mr-2">{getNotificationIcon(notification.type)}</span>
                      <span className={`font-semibold text-lg ${notification.is_read ? 'text-gray-700' : 'text-gray-900'}`}>
                        {notification.title}
                      </span>
                    </div>
                    
                    <div className={`text-base mb-2 ${notification.is_read ? 'text-gray-600' : 'text-gray-800'}`}>
                      {notification.message}
                    </div>
                    
                    <div className="text-sm text-gray-500">
                      {formatDate(notification.created_at)}
                    </div>
                  </div>
                  
                  <div className="flex items-center ml-2">
                    {!notification.is_read && (
                      <button
                        onClick={() => handleMarkAsRead(notification.id)}
                        className="mr-2 p-2 hover:bg-gray-100 rounded"
                        title="Mark as read"
                      >
                        <Check size={16} className="text-pte-teal" />
                      </button>
                    )}
                    
                    <button
                      onClick={() => handleDeleteNotification(notification.id)}
                      className="p-2 hover:bg-gray-100 rounded"
                      title="Delete notification"
                    >
                      <Trash2 size={16} className="text-red-500" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      {notifications.length > 0 && (
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleViewAllNotifications}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg text-sm font-medium"
          >
            close
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
