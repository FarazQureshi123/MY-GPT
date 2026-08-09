import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getChats } from "../services/api.js";

function ProtectedRoute({ children }) {
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    getChats()
      .then(() => setStatus("authenticated"))
      .catch((err) => {
        if (err.response?.status === 401) {
          setStatus("unauthenticated");
        } else {
          setStatus("authenticated");
        }
      });
  }, []);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
        <p className="text-neutral-400 text-sm">Loading…</p>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
