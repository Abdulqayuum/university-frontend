import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { INITIAL_NOTIFICATIONS, Notification, NotifModule, NotifType } from "@/lib/notifications";
import { apiClient, getAccessToken } from "@/lib/apiClient";

export type NotifPrefs = Record<NotifModule, boolean>;

const ALL_MODULES: NotifModule[] = [
  "finance", "exams", "attendance", "admissions",
  "hr", "library", "hostel", "transport",
];

const PREFS_KEY = "ums_notif_prefs";

function loadPrefs(): NotifPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      return JSON.parse(raw) as NotifPrefs;
    }
  } catch {
    // Ignore invalid local state and fall back to defaults.
  }

  return Object.fromEntries(ALL_MODULES.map((module) => [module, true])) as NotifPrefs;
}

function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function mapDbNotifications(rows: Awaited<ReturnType<typeof apiClient.notifications.list>>): Notification[] {
  return rows.map((row) => ({
    id: `db-${row.id}`,
    title: row.title,
    body: row.body,
    module: (row.module as NotifModule) ?? "hr",
    type: (row.type as NotifType) ?? "system",
    time: formatRelativeTime(row.created_at),
    timestamp: new Date(row.created_at).getTime(),
    read: Boolean(row.read),
    link: row.link ?? undefined,
  }));
}

interface NotifContextType {
  notifications: Notification[];
  unreadCount: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
  prefs: NotifPrefs;
  setPrefs: (prefs: NotifPrefs) => void;
}

const NotifContext = createContext<NotifContextType | null>(null);

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const [staticNotifs, setStaticNotifs] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const [dbNotifs, setDbNotifs] = useState<Notification[]>([]);
  const [prefs, setPrefsState] = useState<NotifPrefs>(loadPrefs);

  useEffect(() => {
    let active = true;

    const fetchNotifications = async () => {
      if (!getAccessToken()) {
        if (active) {
          setDbNotifs([]);
        }
        return;
      }

      try {
        const rows = await apiClient.notifications.list();
        if (active) {
          setDbNotifs(mapDbNotifications(rows));
        }
      } catch {
        if (active) {
          setDbNotifs([]);
        }
      }
    };

    fetchNotifications();
    const interval = window.setInterval(fetchNotifications, 60_000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const allNotifs = [...dbNotifs, ...staticNotifs].sort((left, right) => right.timestamp - left.timestamp);
  const visible = allNotifs.filter((notification) => prefs[notification.module] !== false);
  const unreadCount = visible.filter((notification) => !notification.read).length;

  const setPrefs = useCallback((next: NotifPrefs) => {
    setPrefsState(next);
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  }, []);

  const markRead = useCallback(async (id: string) => {
    if (id.startsWith("db-")) {
      const rawId = id.replace("db-", "");
      try {
        await apiClient.notifications.markRead(rawId);
      } catch {
        return;
      }
      setDbNotifs((prev) => prev.map((notification) => (
        notification.id === id ? { ...notification, read: true } : notification
      )));
      return;
    }

    setStaticNotifs((prev) => prev.map((notification) => (
      notification.id === id ? { ...notification, read: true } : notification
    )));
  }, []);

  const markAllRead = useCallback(async () => {
    try {
      await apiClient.notifications.markAllRead();
    } catch {
      return;
    }
    setDbNotifs((prev) => prev.map((notification) => ({ ...notification, read: true })));
    setStaticNotifs((prev) => prev.map((notification) => ({ ...notification, read: true })));
  }, []);

  return React.createElement(
    NotifContext.Provider,
    { value: { notifications: visible, unreadCount, markRead, markAllRead, prefs, setPrefs } },
    children,
  );
}

export function useNotifications() {
  const ctx = useContext(NotifContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationsProvider");
  return ctx;
}
