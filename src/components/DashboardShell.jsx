
import { useCallback, useEffect, useState } from 'react';

import {
  Bell,
  Building2,
  Check,
  CheckCheck,
  Home,
  LogOut,
  ShieldCheck,
  Truck,
  UserCircle,
  X,
} from 'lucide-react';

import AdminDashboard from './AdminDashboard';
import ShipperDashboard from './ShipperDashboard';
import TruckerDashboard from './TruckerDashboard';

import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../services/apiClient';

const ROLE_META = {
  admin: {
    label: 'Admin Dashboard',
    icon: ShieldCheck,
    description: 'Manage your logistics operations',
  },
  shipper: {
    label: 'Shipper Dashboard',
    icon: Building2,
    description: 'Manage your freight bookings',
  },
  trucker: {
    label: 'Trucker Dashboard',
    icon: Truck,
    description: 'Manage your transportation jobs',
  },
};

export default function DashboardShell({ user, onLogout, onBackHome }) {
  const meta = ROLE_META[user.role] || {
    label: 'Dashboard',
    icon: UserCircle,
    description: 'Welcome to TruckSaathi',
  };

  const Icon = meta.icon;

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationError, setNotificationError] = useState('');
  const [busyNotificationId, setBusyNotificationId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);

  const isShipper = user.role === 'shipper';

  const loadNotifications = useCallback(async (showLoader = false) => {
    if (!isShipper) return;

    if (showLoader) {
      setNotificationLoading(true);
    }

    try {
      const response = await fetchNotifications();

      setNotifications(
        Array.isArray(response.notifications)
          ? response.notifications
          : []
      );

      setUnreadCount(Number(response.unreadCount) || 0);
      setNotificationError('');
    } catch (error) {
      setNotificationError(
        error.message || 'Unable to load notifications.'
      );
    } finally {
      if (showLoader) {
        setNotificationLoading(false);
      }
    }
  }, [isShipper]);

  useEffect(() => {
    if (!isShipper) return;

    loadNotifications(true);

    const intervalId = window.setInterval(() => {
      loadNotifications();
    }, 10000);

    return () => window.clearInterval(intervalId);
  }, [isShipper, loadNotifications]);

  async function handleMarkRead(notificationId) {
    setBusyNotificationId(notificationId);
    setNotificationError('');

    try {
      await markNotificationRead(notificationId);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.id === notificationId
            ? { ...notification, isRead: 1 }
            : notification
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (error) {
      setNotificationError(
        error.message || 'Unable to mark notification as read.'
      );
    } finally {
      setBusyNotificationId(null);
    }
  }

  async function handleMarkAllRead() {
    setMarkingAll(true);
    setNotificationError('');

    try {
      await markAllNotificationsRead();

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: 1,
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      setNotificationError(
        error.message || 'Unable to mark notifications as read.'
      );
    } finally {
      setMarkingAll(false);
    }
  }

  function formatNotificationDate(dateValue) {
    if (!dateValue) return '';

    const date = new Date(
      String(dateValue).replace(' ', 'T') + 'Z'
    );

    if (Number.isNaN(date.getTime())) return '';

    return date.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-700 text-white shadow-sm">
              <Truck className="h-6 w-6" />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                Truck<span className="text-blue-700">Saathi</span>
              </h1>
              <p className="text-xs text-slate-500">
                Delivering Trust, Connecting India
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">

            {/* Shipper Notifications */}
            {isShipper && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifications((previous) => !previous);
                    if (!showNotifications) {
                      loadNotifications(true);
                    }
                  }}
                  aria-label="Notifications"
                  aria-expanded={showNotifications}
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                >
                  <Bell className="h-5 w-5" />

                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 top-12 z-50 w-[min(350px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">

                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                      <div>
                        <h3 className="font-bold text-slate-900">
                          Notifications
                        </h3>
                        <p className="text-xs text-slate-500">
                          {unreadCount} unread notifications
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            disabled={markingAll}
                            onClick={handleMarkAllRead}
                            title="Mark all as read"
                            className="rounded-lg p-2 text-blue-700 hover:bg-blue-50 disabled:opacity-50"
                          >
                            <CheckCheck className="h-4 w-4" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setShowNotifications(false)}
                          title="Close notifications"
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {notificationError && (
                      <p className="border-b border-red-100 bg-red-50 px-4 py-2 text-xs text-red-700">
                        {notificationError}
                      </p>
                    )}

                    <div className="max-h-[380px] overflow-y-auto">
                      {notificationLoading ? (
                        <div className="p-6 text-center text-sm text-slate-500">
                          Loading notifications...
                        </div>
                      ) : notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <Bell className="mx-auto h-8 w-8 text-slate-300" />
                          <p className="mt-2 text-sm font-semibold text-slate-700">
                            No notifications yet
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Your booking updates will appear here.
                          </p>
                        </div>
                      ) : (
                        notifications.map((notification) => {
                          const isRead = Boolean(notification.isRead);
                          const isBusy =
                            busyNotificationId === notification.id;

                          return (
                            <div
                              key={notification.id}
                              className={`border-b border-slate-100 px-4 py-3 transition ${
                                isRead
                                  ? 'bg-white'
                                  : 'bg-blue-50/70'
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                                  <Bell className="h-4 w-4" />
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-start justify-between gap-2">
                                    <p className="text-sm font-semibold text-slate-900">
                                      {notification.title}
                                    </p>

                                    {!isRead && (
                                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                                    )}
                                  </div>

                                  <p className="mt-1 text-xs leading-5 text-slate-600">
                                    {notification.message}
                                  </p>

                                  <div className="mt-2 flex items-center justify-between gap-2">
                                    <span className="text-[11px] text-slate-400">
                                      {formatNotificationDate(
                                        notification.createdAt
                                      )}
                                    </span>

                                    {!isRead && (
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() =>
                                          handleMarkRead(notification.id)
                                        }
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 disabled:opacity-50"
                                      >
                                        <Check className="h-3 w-3" />
                                        {isBusy ? 'Saving...' : 'Mark read'}
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {notifications.length > 0 && unreadCount > 0 && (
                      <div className="border-t border-slate-100 px-4 py-2 text-center">
                        <button
                          type="button"
                          disabled={markingAll}
                          onClick={handleMarkAllRead}
                          className="text-xs font-semibold text-blue-700 hover:text-blue-900 disabled:opacity-50"
                        >
                          {markingAll
                            ? 'Updating...'
                            : 'Mark all as read'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="hidden items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {user.fullName}
                </p>
                <p className="text-xs capitalize text-slate-500">
                  {user.role} Account
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            >
              <Home className="h-4 w-4" />
              Home
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-600"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-7">
          <div className="flex items-center gap-2">
            <Icon className="h-6 w-6 text-blue-700" />
            <h2 className="text-2xl font-bold text-slate-900">
              {meta.label}
            </h2>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {meta.description}
          </p>
        </div>

        {user.role === 'admin' ? (
          <AdminDashboard currentUser={user} />
        ) : user.role === 'shipper' ? (
          <ShipperDashboard currentUser={user} />
        ) : user.role === 'trucker' ? (
          <TruckerDashboard currentUser={user} />
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            Welcome, {user.fullName}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 text-center text-xs text-slate-500 sm:px-6 lg:px-8">
          © {new Date().getFullYear()} TruckSaathi. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
