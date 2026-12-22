
import { useEffect, useState } from 'react';
import {
  Users,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
  Trash2,
  AlertCircle,
  BarChart3,
  TrendingUp,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  FileDown,
  Eye,
} from 'lucide-react';

import {
  fetchAdminOverview,
  fetchAdminUsers,
  toggleUserActive,
  fetchBookings,
  updateBookingStatus,
  deleteBooking,
} from '../services/apiClient';

export default function AdminDashboard({ currentUser }) {
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);

  async function loadDashboard() {
    setLoading(true);
    setError('');

    try {
      const [overviewResult, usersResult, bookingsResult] =
        await Promise.all([
          fetchAdminOverview(),
          fetchAdminUsers(),
          fetchBookings(),
        ]);

      setOverview(
        overviewResult?.data?.data ??
        overviewResult?.data ??
        overviewResult
      );

      const userData =
        usersResult?.data?.data ??
        usersResult?.data ??
        usersResult;

      const bookingData =
        bookingsResult?.data?.data ??
        bookingsResult?.data ??
        bookingsResult;

      setUsers(Array.isArray(userData) ? userData : userData?.users || []);

      setBookings(
        Array.isArray(bookingData)
          ? bookingData
          : bookingData?.bookings || []
      );
    } catch (err) {
      setError(
        err?.message || 'Unable to load admin dashboard.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleUserStatus(user) {
    try {
      setBusyId(user.id);
      await toggleUserActive(user.id, !user.isActive);
      await loadDashboard();
    } catch (err) {
      setError(err?.message || 'Could not update user.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleBookingStatus(booking, status) {
    try {
      setBusyId(booking.id);
      await updateBookingStatus(booking.id, status);
      await loadDashboard();
    } catch (err) {
      setError(err?.message || 'Could not update booking.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteBooking(booking) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this booking?'
    );

    if (!confirmed) return;

    try {
      setBusyId(booking.id);
      await deleteBooking(booking.id);
      await loadDashboard();
    } catch (err) {
      setError(err?.message || 'Could not delete booking.');
    } finally {
      setBusyId(null);
    }
  }

  const totalUsers = overview?.totalUsers ?? users.length;
  const totalBookings = overview?.totalBookings ?? bookings.length;

  const countStatus = (status) =>
    bookings.filter(
      (booking) => booking.status?.toLowerCase() === status
    ).length;

  const pendingCount = countStatus('pending');
  const acceptedCount = countStatus('accepted');
  const transitCount = countStatus('in_transit');
  const deliveredCount = countStatus('delivered');
  const cancelledCount = countStatus('cancelled');

  const filteredUsers = users.filter((user) =>
    `${user.fullName || ''} ${user.email || ''} ${user.role || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch =
      `${booking.source || ''} ${booking.destination || ''} ${
        booking.shipperName || ''
      } ${booking.truckerName || ''} ${booking.status || ''}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' || booking.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const stats = [
    {
      title: 'Total Users',
      value: totalUsers,
      icon: Users,
    },
    {
      title: 'Total Bookings',
      value: totalBookings,
      icon: Package,
    },
    {
      title: 'Shippers',
      value: users.filter((u) => u.role === 'shipper').length,
      icon: UserCheck,
    },
    {
      title: 'Truckers',
      value: users.filter((u) => u.role === 'trucker').length,
      icon: ShieldCheck,
    },
  ];

  const statusData = [
    { label: 'Pending', value: pendingCount, color: 'bg-amber-500' },
    { label: 'Accepted', value: acceptedCount, color: 'bg-blue-500' },
    { label: 'In Transit', value: transitCount, color: 'bg-indigo-500' },
    { label: 'Delivered', value: deliveredCount, color: 'bg-green-500' },
    { label: 'Cancelled', value: cancelledCount, color: 'bg-red-500' },
  ];

  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    const count = bookings.filter((booking) => {
      const bookingDate = new Date(
        booking.createdAt || booking.created_at
      );

      return (
        !Number.isNaN(bookingDate.getTime()) &&
        bookingDate.getMonth() === date.getMonth() &&
        bookingDate.getFullYear() === date.getFullYear()
      );
    }).length;

    return {
      month: date.toLocaleString('en-IN', { month: 'short' }),
      count,
    };
  });

  const maxMonthlyCount = Math.max(
    ...monthlyData.map((item) => item.count),
    1
  );

  function exportBookingsCSV() {
    const headers = [
      'Booking ID',
      'Shipper',
      'Trucker',
      'Source',
      'Destination',
      'Mobile',
      'Cargo Details',
      'Vehicle Type',
      'Status',
      'Created At',
    ];

    const rows = filteredBookings.map((booking) => [
      booking.id,
      booking.shipperName || '',
      booking.truckerName || '',
      booking.source || '',
      booking.destination || '',
      booking.mobile || '',
      booking.cargoDetails || '',
      booking.vehicleType || '',
      booking.status || '',
      booking.createdAt || '',
    ]);

    const escapeCSV = (value) =>
      `"${String(value ?? '').replace(/"/g, '""')}"`;

    const csvContent = [
      headers.map(escapeCSV).join(','),
      ...rows.map((row) => row.map(escapeCSV).join(',')),
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'TruckSaathi_Bookings_Report.csv';
    link.click();

    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center">
        <RefreshCw className="mx-auto mb-3 h-6 w-6 animate-spin" />
        Loading admin dashboard...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Admin Dashboard
          </h2>
          <p className="text-sm text-slate-500">
            Welcome, {currentUser?.fullName || 'Administrator'}
          </p>
        </div>

        <button
          onClick={loadDashboard}
          className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm hover:bg-slate-50"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{stat.title}</p>
                <Icon className="h-5 w-5 text-slate-500" />
              </div>
              <p className="mt-3 text-3xl font-bold">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2">
        {['overview', 'analytics', 'users', 'bookings'].map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setSearch('');
            }}
            className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${
              activeTab === tab
                ? 'bg-slate-900 text-white'
                : 'border bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab === 'analytics' ? 'Analytics & Reports' : tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="rounded-xl border bg-white p-6">
          <h3 className="text-lg font-semibold">Platform Overview</h3>
          <p className="mt-2 text-sm text-slate-600">
            Manage TruckSaathi users and monitor freight bookings.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              {
                title: 'Manage Users',
                description: 'Manage shipper and trucker accounts.',
                icon: Users,
                tab: 'users',
              },
              {
                title: 'Manage Bookings',
                description: 'View and manage freight bookings.',
                icon: Package,
                tab: 'bookings',
              },
              {
                title: 'View Analytics',
                description: 'Check booking performance and reports.',
                icon: BarChart3,
                tab: 'analytics',
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.tab}
                  onClick={() => setActiveTab(item.tab)}
                  className="rounded-lg border p-4 text-left hover:bg-slate-50"
                >
                  <Icon className="mb-2 h-5 w-5" />
                  <span className="font-semibold">{item.title}</span>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-bold">Analytics & Reports</h3>
            <p className="text-sm text-slate-500">
              Monitor booking performance and platform activity.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Pending',
                value: pendingCount,
                icon: Clock,
                color: 'text-amber-600',
                bg: 'bg-amber-50',
              },
              {
                title: 'In Transit',
                value: transitCount,
                icon: Truck,
                color: 'text-indigo-600',
                bg: 'bg-indigo-50',
              },
              {
                title: 'Delivered',
                value: deliveredCount,
                icon: CheckCircle2,
                color: 'text-green-600',
                bg: 'bg-green-50',
              },
              {
                title: 'Cancelled',
                value: cancelledCount,
                icon: XCircle,
                color: 'text-red-600',
                bg: 'bg-red-50',
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-xl border bg-white p-5"
                >
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">
                      {item.title}
                    </span>
                    <div className={`rounded-lg p-2 ${item.bg}`}>
                      <Icon className={`h-5 w-5 ${item.color}`} />
                    </div>
                  </div>
                  <p className="mt-3 text-3xl font-bold">{item.value}</p>
                </div>
              );
            })}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border bg-white p-5">
              <h3 className="font-semibold">Booking Status Overview</h3>
              <p className="mt-1 text-xs text-slate-500">
                Distribution of current bookings
              </p>

              <div className="mt-6 space-y-5">
                {statusData.map((item) => {
                  const percentage = bookings.length
                    ? (item.value / bookings.length) * 100
                    : 0;

                  return (
                    <div key={item.label}>
                      <div className="mb-2 flex justify-between text-sm">
                        <span>{item.label}</span>
                        <span>
                          {item.value} ({percentage.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${item.color}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border bg-white p-5">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold">Monthly Bookings</h3>
              </div>

              <p className="mt-1 text-xs text-slate-500">
                Last six months
              </p>

              <div className="mt-6 flex h-48 items-end justify-around gap-3 border-b px-2">
                {monthlyData.map((item) => (
                  <div
                    key={item.month}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                  >
                    <span className="text-xs">{item.count}</span>
                    <div
                      className="w-full max-w-10 rounded-t-md bg-blue-600"
                      style={{
                        height: `${Math.max(
                          (item.count / maxMonthlyCount) * 125,
                          item.count > 0 ? 8 : 3
                        )}px`,
                      }}
                    />
                    <span className="pb-2 text-xs text-slate-500">
                      {item.month}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border bg-white p-5">
            <h3 className="font-semibold">Platform Activity Summary</h3>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg bg-slate-50 p-4">
                <Users className="mb-2 h-5 w-5" />
                <p className="text-sm text-slate-500">Registered Users</p>
                <p className="mt-1 text-2xl font-bold">{totalUsers}</p>
              </div>

              <div className="rounded-lg bg-slate-50 p-4">
                <UserCheck className="mb-2 h-5 w-5" />
                <p className="text-sm text-slate-500">Shippers</p>
                <p className="mt-1 text-2xl font-bold">
                  {users.filter((u) => u.role === 'shipper').length}
                </p>
              </div>

              <div className="rounded-lg bg-slate-50 p-4">
                <Truck className="mb-2 h-5 w-5" />
                <p className="text-sm text-slate-500">Truckers</p>
                <p className="mt-1 text-2xl font-bold">
                  {users.filter((u) => u.role === 'trucker').length}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="overflow-hidden rounded-xl border bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4">
            <h3 className="font-semibold">User Management</h3>

            <div className="flex items-center gap-2 rounded-lg border px-3">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search users..."
                className="w-40 py-2 text-sm outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td className="p-3 font-medium">
                      {user.fullName || '—'}
                    </td>
                    <td className="p-3">{user.email || '—'}</td>
                    <td className="p-3 capitalize">{user.role || '—'}</td>
                    <td className="p-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs ${
                          user.isActive
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="p-3">
                      <button
                        disabled={
                          busyId === user.id ||
                          user.id === currentUser?.id
                        }
                        onClick={() => handleUserStatus(user)}
                        className="rounded-lg border px-3 py-1.5 text-xs disabled:opacity-40"
                      >
                        {busyId === user.id
                          ? 'Please wait...'
                          : user.isActive
                            ? 'Deactivate'
                            : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-6 text-center">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'bookings' && (
        <div className="overflow-hidden rounded-xl border bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4">
            <h3 className="font-semibold">Booking Management</h3>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border bg-white px-3 py-2 text-sm"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="in_transit">In Transit</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>

              <div className="flex items-center gap-2 rounded-lg border px-3">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search bookings..."
                  className="w-36 py-2 text-sm outline-none"
                />
              </div>

              <button
                onClick={exportBookingsCSV}
                className="flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800"
              >
                <FileDown className="h-4 w-4" />
                Export CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-3">Shipper</th>
                  <th className="p-3">Trucker</th>
                  <th className="p-3">Route</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Update Status</th>
                  <th className="p-3">Details</th>
                  <th className="p-3">Delete</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id}>
                    <td className="p-3">{booking.shipperName || '—'}</td>
                    <td className="p-3">{booking.truckerName || '—'}</td>
                    <td className="p-3">
                      {booking.source || '—'} → {booking.destination || '—'}
                    </td>
                    <td className="p-3 capitalize">
                      {booking.status?.replace('_', ' ') || '—'}
                    </td>
                    <td className="p-3">
                      <select
                        disabled={busyId === booking.id}
                        value={booking.status || ''}
                        onChange={(e) =>
                          handleBookingStatus(booking, e.target.value)
                        }
                        className="rounded-lg border p-2 text-xs"
                      >
                        {[
                          'pending',
                          'accepted',
                          'in_transit',
                          'delivered',
                          'cancelled',
                        ].map((status) => (
                          <option key={status} value={status}>
                            {status.replace('_', ' ')}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => setSelectedBooking(booking)}
                        className="rounded-lg border p-2 text-blue-600 hover:bg-blue-50"
                        title="View booking details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                    <td className="p-3">
                      <button
                        disabled={busyId === booking.id}
                        onClick={() => handleDeleteBooking(booking)}
                        className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-40"
                        title="Delete booking"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredBookings.length === 0 && (
                  <tr>
                    <td colSpan="7" className="p-6 text-center text-slate-500">
                      No bookings found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xl font-bold">
                Booking Details #{selectedBooking.id}
              </h3>

              <button
                onClick={() => setSelectedBooking(null)}
                className="rounded-lg border px-3 py-1 text-sm hover:bg-slate-100"
              >
                Close
              </button>
            </div>

            <div className="mt-5 space-y-3 text-sm">
              {[
                ['Shipper', selectedBooking.shipperName],
                ['Trucker', selectedBooking.truckerName],
                ['Source', selectedBooking.source],
                ['Destination', selectedBooking.destination],
                ['Contact Number', selectedBooking.mobile],
                ['Cargo Details', selectedBooking.cargoDetails],
                ['Vehicle Type', selectedBooking.vehicleType],
                ['Status', selectedBooking.status?.replace('_', ' ')],
                ['Created At', selectedBooking.createdAt],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b pb-2"
                >
                  <span className="font-medium text-slate-500">
                    {label}
                  </span>
                  <span className="text-right text-slate-900">
                    {value || 'Not available'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
