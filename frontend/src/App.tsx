import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

// Layouts
import { MainLayout } from './components/layout/MainLayout';
import { AdminLayout } from './components/layout/AdminLayout';
import { StaffLayout } from './components/layout/StaffLayout';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { CollectionPage } from './pages/public/CollectionPage';
import { WatchDetailsPage } from './pages/public/WatchDetailsPage';
import { BrandsPage } from './pages/public/BrandsPage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';

// Customer Pages
import { CustomerDashboard } from './pages/customer/CustomerDashboard';
import { MyProfile } from './pages/customer/MyProfile';
import { MyBookings } from './pages/customer/MyBookings';
import { BookingDetails } from './pages/customer/BookingDetails';
import { MyAppointments } from './pages/customer/MyAppointments';
import { MyWishlist } from './pages/customer/MyWishlist';
import { MyOrders } from './pages/customer/MyOrders';
import { PaymentHistory } from './pages/customer/PaymentHistory';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { WatchManagement } from './pages/admin/WatchManagement';
import AddEditWatch from './pages/admin/AddEditWatch';
import BrandManagement from './pages/admin/BrandManagement';
import CategoryManagement from './pages/admin/CategoryManagement';
import InventoryManagement from './pages/admin/InventoryManagement';
import BookingManagement from './pages/admin/BookingManagement';
import AppointmentManagement from './pages/admin/AppointmentManagement';
import CustomerManagement from './pages/admin/CustomerManagement';
import OrderManagement from './pages/admin/OrderManagement';
import PaymentManagement from './pages/admin/PaymentManagement';
import StaffManagement from './pages/admin/StaffManagement';
import CertificateManagement from './pages/admin/CertificateManagement';
import ServiceHistoryManagement from './pages/admin/ServiceHistoryManagement';
import ReportsPage from './pages/admin/ReportsPage';

// Staff Pages
import StaffDashboard from './pages/staff/StaffDashboard';
import AssignedBookings from './pages/staff/AssignedBookings';
import AssignedAppointments from './pages/staff/AssignedAppointments';
import WatchHandover from './pages/staff/WatchHandover';
import CustomerLookup from './pages/staff/CustomerLookup';
import ServiceLogging from './pages/staff/ServiceLogging';

// Protected Route Guard
function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles?: string[];
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0B0B0B] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#C8A96B] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'staff') return <Navigate to="/staff/dashboard" replace />;
    return <Navigate to="/customer/dashboard" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public and Customer Routes wrapped in MainLayout */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/collections" element={<CollectionPage />} />
              <Route path="/collection" element={<CollectionPage />} />
              <Route path="/collections/:id" element={<WatchDetailsPage />} />
              <Route path="/collection/:id" element={<WatchDetailsPage />} />
              <Route path="/watches/:id" element={<WatchDetailsPage />} />
              <Route path="/brands" element={<BrandsPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/customer" element={<Navigate to="/customer/dashboard" replace />} />

              {/* Customer Protected Routes */}
              <Route
                path="/customer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['customer', 'admin']}>
                    <CustomerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/profile"
                element={
                  <ProtectedRoute allowedRoles={['customer', 'admin', 'staff']}>
                    <MyProfile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/bookings"
                element={
                  <ProtectedRoute allowedRoles={['customer', 'admin']}>
                    <MyBookings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/bookings/:id"
                element={
                  <ProtectedRoute allowedRoles={['customer', 'admin', 'staff']}>
                    <BookingDetails />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/appointments"
                element={
                  <ProtectedRoute allowedRoles={['customer', 'admin']}>
                    <MyAppointments />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/wishlist"
                element={
                  <ProtectedRoute allowedRoles={['customer', 'admin']}>
                    <MyWishlist />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/orders"
                element={
                  <ProtectedRoute allowedRoles={['customer', 'admin']}>
                    <MyOrders />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/payments"
                element={
                  <ProtectedRoute allowedRoles={['customer', 'admin']}>
                    <PaymentHistory />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* Admin Portal */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="watches" element={<WatchManagement />} />
              <Route path="watches/new" element={<AddEditWatch />} />
              <Route path="watches/:id/edit" element={<AddEditWatch />} />
              <Route path="brands" element={<BrandManagement />} />
              <Route path="categories" element={<CategoryManagement />} />
              <Route path="inventory" element={<InventoryManagement />} />
              <Route path="bookings" element={<BookingManagement />} />
              <Route path="appointments" element={<AppointmentManagement />} />
              <Route path="customers" element={<CustomerManagement />} />
              <Route path="orders" element={<OrderManagement />} />
              <Route path="payments" element={<PaymentManagement />} />
              <Route path="staff" element={<StaffManagement />} />
              <Route path="certificates" element={<CertificateManagement />} />
              <Route path="service-history" element={<ServiceHistoryManagement />} />
              <Route path="reports" element={<ReportsPage />} />
            </Route>

            {/* Staff Portal */}
            <Route
              path="/staff"
              element={
                <ProtectedRoute allowedRoles={['staff', 'admin']}>
                  <StaffLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/staff/dashboard" replace />} />
              <Route path="dashboard" element={<StaffDashboard />} />
              <Route path="bookings" element={<AssignedBookings />} />
              <Route path="appointments" element={<AssignedAppointments />} />
              <Route path="handover" element={<WatchHandover />} />
              <Route path="customers" element={<CustomerLookup />} />
              <Route path="service" element={<ServiceLogging />} />
            </Route>

            {/* 404 Catch All */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}