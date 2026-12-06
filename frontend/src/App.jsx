import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home/Home";
import ServiceDetails from "./pages/ServiceDetails/ServiceDetails";
import Register from "./pages/Register/Register";
import Login from "./pages/Login/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import Checkout from "./pages/Checkout/Checkout";
import CheckoutSuccess from "./pages/CheckoutSuccess/CheckoutSuccess";
import ContractDetails from "./pages/ContractDetails/ContractDetails";
import BriefDetails from "./pages/BriefDetails/BriefDetails";
import ProjectDetails from "./pages/ProjectDetails/ProjectDetails";
import AdminRoute from "./components/AdminRoute/AdminRoute";
import AdminProjects from "./pages/AdminProjects/AdminProjects";
import TeamRoute from "./components/TeamRoute/TeamRoute";
import TeamDashboard from "./pages/TeamDashboard/TeamDashboard";
import CurrentUserContext from "./contexts/CurrentUserContext";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import AdminDashboard from "./pages/AdminDashboard/AdminDashboard";
import AdminTeam from "./pages/AdminTeam/AdminTeam";
import TeamInviteAccept from "./pages/TeamInviteAccept/TeamInviteAccept";
import PasswordReset from "./pages/PasswordReset/PasswordReset";
import ForgotPassword from "./pages/ForgotPassword/ForgotPassword";
import VerifyEmail from "./pages/VerifyEmail/VerifyEmail";

import { getCurrentUser } from "./api/authApi";

function App() {
  const [currentUser, setCurrentUser] = useState(null);

  const [isAuthLoading, setIsAuthLoading] = useState(() =>
    Boolean(localStorage.getItem("jwt")),
  );

  useEffect(() => {
    const token = localStorage.getItem("jwt");

    if (!token) {
      return;
    }

    getCurrentUser(token)
      .then((user) => {
        setCurrentUser(user);
      })
      .catch(() => {
        localStorage.removeItem("jwt");
        setCurrentUser(null);
      })
      .finally(() => {
        setIsAuthLoading(false);
      });
  }, []);

  return (
    <CurrentUserContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        isAuthLoading,
      }}
    >
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/services/:slug" element={<ServiceDetails />} />

        <Route path="/register" element={<Register />} />

        <Route path="/login" element={<Login />} />

        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/checkout/:orderId"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />

        <Route
          path="/checkout/success"
          element={
            <ProtectedRoute>
              <CheckoutSuccess />
            </ProtectedRoute>
          }
        />

        <Route
          path="/contracts/:orderId"
          element={
            <ProtectedRoute>
              <ContractDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/briefs/:orderId"
          element={
            <ProtectedRoute>
              <BriefDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/:projectId"
          element={
            <ProtectedRoute>
              <ProjectDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/dashboard"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/projects"
          element={
            <AdminRoute>
              <AdminProjects />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/team"
          element={
            <AdminRoute>
              <AdminTeam />
            </AdminRoute>
          }
        />

        <Route path="/team/invitations/:token" element={<TeamInviteAccept />} />

        <Route path="/password-reset/:token" element={<PasswordReset />} />

        <Route path="/verify-email/:token" element={<VerifyEmail />} />

        <Route
          path="/team/dashboard"
          element={
            <TeamRoute>
              <TeamDashboard />
            </TeamRoute>
          }
        />
      </Routes>
    </CurrentUserContext.Provider>
  );
}

export default App;
