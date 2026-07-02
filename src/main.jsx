import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { AuthProvider, useAuth } from "./context/AuthContext";
import PehraLanding from "./PehraLanding.jsx";
import Dashboard from "./Dashboard.jsx";

function AppRouter() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Dashboard /> : <PehraLanding />;
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  </StrictMode>
);
