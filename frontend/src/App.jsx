import { Navigate, Route, Routes } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import DashboardPage from "./pages/DashboardPage";
import ProtectedRoute from "./components/ProtectedRoute";
import AppShell from "./components/AppShell";
import HomePage from "./pages/HomePage";
import SettingsPage from "./pages/SettingsPage";

const getDefaultTabPath = () => {
  const tab = localStorage.getItem("pref_default_tab");
  return tab === "dashboard" ? "/dashboard" : "/home";
};

const App = () => {
  const defaultTabPath = getDefaultTabPath();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/" element={<Navigate to={defaultTabPath} replace />} />
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="/home" element={<HomePage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route
        path="*"
        element={
          <ProtectedRoute>
            <Navigate to={defaultTabPath} replace />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

export default App;
