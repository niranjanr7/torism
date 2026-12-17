import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { DashboardLayout, PublicLayout } from './layouts';
import {
  AdminBookingsPage, AdminDashboard, AdminResourcePage, AdminReviewsPage, CustomerBookingsPage,
  CustomerBudgetPage, CustomerDashboard, CustomerReviewsPage, GuideDashboard, GuideToursPage, NotificationsPage,
  ProfilePage, ReportsPage, WishlistPage
} from './dashboardPages';
import {
  AboutPage, BookingSuccessPage, ContactPage, DestinationDetailsPage, DestinationsPage, ForgotPasswordPage, HomePage,
  PackageDetailsPage, PackagesPage, RegisterPage
} from './publicPages';
import Login from './pages/auth/Login';
import ProtectedRoute from './routes/ProtectedRoute';
import RoleRoute from './routes/RoleRoute';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="destinations" element={<DestinationsPage />} />
        <Route path="destinations/:id" element={<DestinationDetailsPage />} />
        <Route path="packages" element={<PackagesPage />} />
        <Route path="packages/:id" element={<PackageDetailsPage />} />
        <Route path="booking/success/:id" element={<BookingSuccessPage />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute role="customer" />}>
          <Route path="customer" element={<DashboardLayout role="customer" />}>
            <Route index element={<RoleDashboard />} />
            <Route path="dashboard" element={<CustomerDashboard />} />
            <Route path="budget" element={<CustomerBudgetPage />} />
            <Route path="bookings" element={<CustomerBookingsPage />} />
            <Route path="wishlist" element={<WishlistPage />} />
            <Route path="reviews" element={<CustomerReviewsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route element={<RoleRoute role="guide" />}>
          <Route path="guide" element={<DashboardLayout role="guide" />}>
            <Route index element={<RoleDashboard />} />
            <Route path="dashboard" element={<GuideDashboard />} />
            <Route path="tours" element={<GuideToursPage />} />
            <Route path="availability" element={<GuideAvailabilityPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route element={<RoleRoute role="admin" />}>
          <Route path="admin" element={<DashboardLayout role="admin" />}>
            <Route index element={<RoleDashboard />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="destinations" element={<AdminResourcePage resource="destinations" />} />
            <Route path="packages" element={<AdminResourcePage resource="packages" />} />
            <Route path="bookings" element={<AdminBookingsPage />} />
            <Route path="hotels" element={<AdminResourcePage resource="hotels" />} />
            <Route path="transport" element={<AdminResourcePage resource="transport" />} />
            <Route path="customers" element={<AdminResourcePage resource="customers" />} />
            <Route path="guides" element={<AdminResourcePage resource="guides" />} />
            <Route path="payments" element={<AdminResourcePage resource="payments" />} />
            <Route path="reviews" element={<AdminReviewsPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="settings" element={<AdminResourcePage resource="settings" />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Route>
      </Route>

      <Route path="unauthorised" element={<PublicLayout />}><Route index element={<UnauthorizedPage />} /></Route>
      <Route path="*" element={<PublicLayout />}><Route index element={<NotFoundPage />} /></Route>
    </Routes>
  );
}

function RoleDashboard() {
  const { profile } = useAuth();
  if (profile?.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (profile?.role === 'guide') return <Navigate to="/guide/dashboard" replace />;
  return <Navigate to="/customer/dashboard" replace />;
}

function UnauthorizedPage() {
  return <div className="state-page"><span className="eyebrow">WRONG TURN?</span><h1>This page isn’t<br /><em>on your itinerary.</em></h1><p>Your account doesn’t have access to this area.</p><a className="button button-primary" href="/">Back to the home page ↗</a></div>;
}

function NotFoundPage() {
  return <div className="state-page"><span className="eyebrow">WE TOOK THE SCENIC ROUTE</span><h1>Looks like this<br />page wandered <em>off.</em></h1><p>We can help you find your way back.</p><a className="button button-primary" href="/">Take me home ↗</a></div>;
}

function GuideAvailabilityPage() {
  const { profile } = useAuth();
  return <div className="dashboard-page"><span className="eyebrow">A LITTLE ROOM TO BREATHE</span><h1>Availability</h1><p className="page-description">Your availability is managed by the travel administrator so tour assignments stay in sync.</p><div className="dashboard-panel availability-note"><span className="stat-icon">◷</span><div><h2>Need to update your calendar?</h2><p>Get in touch with the admin team to mark leave or confirm the days you’re available.</p><a className="button button-primary button-small" href="mailto:hello@tourism.travel?subject=Guide%20availability">Request an update ↗</a></div><small>Signed in as {profile?.name}</small></div></div>;
}

