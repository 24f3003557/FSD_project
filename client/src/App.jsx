import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import SiteLayout from "./components/SiteLayout.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import DiscoverPage from "./pages/DiscoverPage.jsx";
import GigDetailPage from "./pages/GigDetailPage.jsx";
import GigFormPage from "./pages/GigFormPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import PublicProfilePage from "./pages/PublicProfilePage.jsx";

function FreelancerRoute({ children }) {
  const { user } = useAuth();
  return user?.role === "freelancer" || user?.role === "admin"
    ? children
    : <Navigate to="/profile" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<DiscoverPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="gigs/:id" element={<GigDetailPage />} />
        <Route path="users/:id" element={<PublicProfilePage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="gigs/new" element={<FreelancerRoute><GigFormPage /></FreelancerRoute>} />
          <Route path="gigs/:id/edit" element={<FreelancerRoute><GigFormPage /></FreelancerRoute>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
