import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import backend from "~backend/client";
import type { Notification, NotificationType } from "~backend/notifications/types";

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  markAsRead: (id: number) => void;
  markAllAsRead: () => void;
  addNotification: (notification: Omit<Notification, "id" | "createdAt" | "read">) => void;
  removeNotification: (id: number) => void;
  requestPermission: () => Promise<boolean>;
  hasPermission: boolean;
  preferences: NotificationPreferences;
  updatePreferences: (prefs: Partial<NotificationPreferences>) => void;
}

interface NotificationPreferences {
  enabled: boolean;
  sound: boolean;
  desktop: boolean;
  email: boolean;
  categories: {
    budget: boolean;
    campaigns: boolean;
    system: boolean;
    team: boolean;
  };
}

const defaultPreferences: NotificationPreferences = {
  enabled: true,
  sound: true,
  desktop: true,
  email: true,
  categories: {
    budget: true,
    campaigns: true,
    system: true,
    team: true,
  },
};

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [hasPermission, setHasPermission] = useState(false);
  const [preferences, setPreferences] = useState<NotificationPreferences>(() => {
    const saved = localStorage.getItem("notificationPreferences");
    return saved ? JSON.parse(saved) : defaultPreferences;
  });
  const queryClient = useQueryClient();

  // Check notification permission on mount
  useEffect(() => {
    if ("Notification" in window) {
      setHasPermission(Notification.permission === "granted");
    }
  }, []);

  // Save preferences to localStorage when they change
  useEffect(() => {
    localStorage.setItem("notificationPreferences", JSON.stringify(preferences));
  }, [preferences]);

  const { data: notificationsData, isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => backend.notifications.list({ unreadOnly: false, limit: 50 }),
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const markReadMutation = useMutation({
    mutationFn: backend.notifications.markRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: backend.notifications.markAllRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const notifications = notificationsData?.notifications || [];
  const unreadCount = notificationsData?.unreadCount || 0;

  const requestPermission = async (): Promise<boolean> => {
    if (!("Notification" in window)) {
      return false;
    }

    const permission = await Notification.requestPermission();
    const granted = permission === "granted";
    setHasPermission(granted);
    return granted;
  };

  const showDesktopNotification = (notification: Notification) => {
    if (!hasPermission || !preferences.enabled || !preferences.desktop) {
      return;
    }

    const categoryEnabled = 
      (notification.type.includes("budget") && preferences.categories.budget) ||
      (notification.type === "campaign_completed" && preferences.categories.campaigns) ||
      (notification.title.toLowerCase().includes("system") && preferences.categories.system) ||
      (notification.title.toLowerCase().includes("team") && preferences.categories.team);

    if (!categoryEnabled) {
      return;
    }

    const desktopNotification = new Notification(notification.title, {
      body: notification.message,
      icon: "/favicon.ico",
      tag: `notification-${notification.id}`,
    });

    desktopNotification.onclick = () => {
      window.focus();
      markAsRead(notification.id);
      desktopNotification.close();
    };

    // Auto-close after 5 seconds
    setTimeout(() => {
      desktopNotification.close();
    }, 5000);
  };

  const playNotificationSound = () => {
    if (!preferences.enabled || !preferences.sound) {
      return;
    }

    // Create and play notification sound
    const audio = new Audio("/notification-sound.mp3");
    audio.volume = 0.3;
    audio.play().catch(() => {
      // Ignore errors if sound can't be played
    });
  };

  const markAsRead = (id: number) => {
    markReadMutation.mutate({ id });
  };

  const markAllAsRead = () => {
    markAllReadMutation.mutate({});
  };

  const addNotification = (notificationData: Omit<Notification, "id" | "createdAt" | "read">) => {
    const newNotification: Notification = {
      ...notificationData,
      id: Date.now(), // Mock ID
      createdAt: new Date(),
      read: false,
    };

    // Update local state immediately
    queryClient.setQueryData(["notifications"], (old: any) => {
      if (!old) return { notifications: [newNotification], unreadCount: 1 };
      return {
        notifications: [newNotification, ...old.notifications],
        unreadCount: old.unreadCount + 1,
      };
    });

    // Show desktop notification
    showDesktopNotification(newNotification);
    
    // Play sound
    playNotificationSound();
  };

  const removeNotification = (id: number) => {
    queryClient.setQueryData(["notifications"], (old: any) => {
      if (!old) return old;
      const notifications = old.notifications.filter((n: Notification) => n.id !== id);
      const unreadCount = notifications.filter((n: Notification) => !n.read).length;
      return { notifications, unreadCount };
    });
  };

  const updatePreferences = (prefs: Partial<NotificationPreferences>) => {
    setPreferences(prev => ({ ...prev, ...prefs }));
  };

  const value: NotificationContextType = {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    addNotification,
    removeNotification,
    requestPermission,
    hasPermission,
    preferences,
    updatePreferences,
  };

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return context;
}
