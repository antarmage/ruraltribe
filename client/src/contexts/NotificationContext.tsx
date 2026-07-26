import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { useToast } from "@/hooks/use-toast";
import type { Asset } from "@shared/schema";

interface Notification {
  id: string;
  type: 'health_alert' | 'yield_alert' | 'maintenance_due' | 'info';
  title: string;
  message: string;
  assetId?: number;
  assetName?: string;
  timestamp: Date;
  read: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotification: (id: string) => void;
  clearAllNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      read: false,
    };

    setNotifications(prev => [newNotification, ...prev]);

    // Show toast notification for high priority alerts
    if (notification.priority === 'high' || notification.priority === 'critical') {
      toast({
        title: notification.title,
        description: notification.message,
        variant: notification.priority === 'critical' ? 'destructive' : 'default',
      });
    }
  }, [toast]);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    );
  }, []);

  const clearNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  // Monitor assets for health alerts
  useEffect(() => {
    if (!user?.id) return;

    const checkAssetHealth = async () => {
      try {
        const response = await fetch(`/api/assets?userId=${user.id}`);
        if (!response.ok) return;
        
        const assets: Asset[] = await response.json();
        
        assets.forEach(asset => {
          // Check for health issues
          if (asset.status === 'check_required') {
            const hasExistingAlert = notifications.some(n => 
              n.assetId === asset.id && 
              n.type === 'health_alert' && 
              !n.read &&
              Date.now() - n.timestamp.getTime() < 30 * 60 * 1000 // 30 minutes
            );

            if (!hasExistingAlert) {
              addNotification({
                type: 'health_alert',
                title: `Health Alert: ${asset.name}`,
                message: `${asset.name} requires immediate attention. Please check its health status.`,
                assetId: asset.id,
                assetName: asset.name,
                priority: 'high',
              });
            }
          }

          // Check for low health scores (cows)
          if (asset.type === 'cow' && asset.metadata?.health_score && asset.metadata.health_score < 80) {
            const hasExistingAlert = notifications.some(n => 
              n.assetId === asset.id && 
              n.type === 'health_alert' && 
              !n.read &&
              Date.now() - n.timestamp.getTime() < 60 * 60 * 1000 // 1 hour
            );

            if (!hasExistingAlert) {
              addNotification({
                type: 'health_alert',
                title: `Low Health Score: ${asset.name}`,
                message: `${asset.name}'s health score is ${asset.metadata.health_score}%. Consider veterinary consultation.`,
                assetId: asset.id,
                assetName: asset.name,
                priority: asset.metadata.health_score < 70 ? 'critical' : 'medium',
              });
            }
          }

          // Check for crops ready for harvest
          if (asset.type === 'field' && asset.status === 'mature') {
            const hasExistingAlert = notifications.some(n => 
              n.assetId === asset.id && 
              n.type === 'yield_alert' && 
              !n.read &&
              Date.now() - n.timestamp.getTime() < 24 * 60 * 60 * 1000 // 24 hours
            );

            if (!hasExistingAlert) {
              addNotification({
                type: 'yield_alert',
                title: `Harvest Ready: ${asset.name}`,
                message: `${asset.name} is ready for harvest. Don't miss the optimal harvest window!`,
                assetId: asset.id,
                assetName: asset.name,
                priority: 'medium',
              });
            }
          }
        });
      } catch (error) {
        console.error('Error checking asset health:', error);
      }
    };

    // Check immediately
    checkAssetHealth();

    // Set up periodic checks every 5 minutes
    const interval = setInterval(checkAssetHealth, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [user?.id, notifications, addNotification]);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      addNotification,
      markAsRead,
      markAllAsRead,
      clearNotification,
      clearAllNotifications,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return context;
}