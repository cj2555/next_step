import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { ArrowLeft, Bell, Check, Trash2, MoreVertical } from 'lucide-react-native';
import { apiService } from '../lib';

interface NotificationScreenProps {
  onBack: () => void;
}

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

const NotificationScreen: React.FC<NotificationScreenProps> = ({ onBack }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiService.getNotifications();
      setNotifications(response.data);
      
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setError('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await apiService.getUnreadNotificationsCount();
      setUnreadCount(response.data.unread_count);
    } catch (err) {
      console.error('Error fetching unread count:', err);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchNotifications(), fetchUnreadCount()]);
    setRefreshing(false);
  };

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      await apiService.markNotificationAsRead(notificationId);
      
      // Update local state
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, is_read: true, read_at: new Date().toISOString() }
            : notification
        )
      );
      
      // Update unread count
      setUnreadCount(prev => Math.max(0, prev - 1));
      
    } catch (err) {
      console.error('Error marking notification as read:', err);
      Alert.alert('Error', 'Failed to mark notification as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await apiService.markAllNotificationsAsRead();
      
      // Update local state
      setNotifications(prev => 
        prev.map(notification => ({ 
          ...notification, 
          is_read: true, 
          read_at: new Date().toISOString() 
        }))
      );
      
      setUnreadCount(0);
      
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
      Alert.alert('Error', 'Failed to mark all notifications as read');
    }
  };

  const handleDeleteNotification = async (notificationId: number) => {
    Alert.alert(
      'Delete Notification',
      'Are you sure you want to delete this notification?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.deleteNotification(notificationId);
              
              // Update local state
              setNotifications(prev => prev.filter(n => n.id !== notificationId));
              
              // Update unread count if it was unread
              const notification = notifications.find(n => n.id === notificationId);
              if (notification && !notification.is_read) {
                setUnreadCount(prev => Math.max(0, prev - 1));
              }
              
            } catch (err) {
              console.error('Error deleting notification:', err);
              Alert.alert('Error', 'Failed to delete notification');
            }
          },
        },
      ]
    );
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

  if (loading) {
    return (
      <View className="flex-1 bg-white justify-center items-center">
        <ActivityIndicator size="large" color="#14B8A6" />
        <Text className="text-gray-600 mt-4">Loading notifications...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between p-4  pt-14 border-b border-gray-200">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={onBack} className="mr-4">
            <ArrowLeft size={24} color="#374151" />
          </TouchableOpacity>
          <View className="flex-row items-center">
            <Bell size={24} color="#14B8A6" />
            <Text className="text-xl font-bold text-gray-900 ml-2">Notifications</Text>
            {unreadCount > 0 && (
              <View className="bg-red-500 rounded-full w-5 h-5 items-center justify-center ml-2">
                <Text className="text-white text-xs font-bold">{unreadCount}</Text>
              </View>
            )}
          </View>
        </View>
        
        {notifications.length > 0 && unreadCount > 0 && (
          <TouchableOpacity
            onPress={handleMarkAllAsRead}
            className="bg-teal-500 px-3 py-1 rounded-full"
          >
            <Text className="text-white text-sm font-medium">Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      {error ? (
        <View className="flex-1 justify-center items-center p-6">
          <Text className="text-red-500 text-center mb-4">{error}</Text>
          <TouchableOpacity
            onPress={fetchNotifications}
            className="bg-teal-500 px-6 py-3 rounded-lg"
          >
            <Text className="text-white font-medium">Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : notifications.length === 0 ? (
        <View className="flex-1 justify-center items-center p-6">
          <Bell size={64} color="#D1D5DB" />
          <Text className="text-gray-500 text-lg font-medium mt-4">No notifications</Text>
          <Text className="text-gray-400 text-center mt-2">
            You're all caught up! We'll notify you when there's something new.
          </Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
        >
          <View className="p-4">
            {notifications.map((notification) => (
              <View
                key={notification.id}
                className={`mb-4 p-4 rounded-lg border-l-4 ${getNotificationColor(notification.type, notification.is_read)}`}
              >
                <View className="flex-row items-start justify-between">
                  <View className="flex-1">
                    <View className="flex-row items-center mb-2">
                      <Text className="text-2xl mr-2">{getNotificationIcon(notification.type)}</Text>
                      <Text className={`font-semibold text-lg ${notification.is_read ? 'text-gray-700' : 'text-gray-900'}`}>
                        {notification.title}
                      </Text>
                    </View>
                    
                    <Text className={`text-base mb-2 ${notification.is_read ? 'text-gray-600' : 'text-gray-800'}`}>
                      {notification.message}
                    </Text>
                    
                    <Text className="text-sm text-gray-500">
                      {formatDate(notification.created_at)}
                    </Text>
                  </View>
                  
                  <View className="flex-row items-center ml-2">
                    {!notification.is_read && (
                      <TouchableOpacity
                        onPress={() => handleMarkAsRead(notification.id)}
                        className="mr-2 p-2"
                      >
                        <Check size={20} color="#14B8A6" />
                      </TouchableOpacity>
                    )}
                    
                    <TouchableOpacity
                      onPress={() => handleDeleteNotification(notification.id)}
                      className="p-2"
                    >
                      <Trash2 size={20} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
};

export default NotificationScreen;

