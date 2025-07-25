import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";

const ProtectedRoute: React.FC = React.memo(() => {
  const { token } = useSelector((state: RootState) => state.user); // Destructure token directly from state
  if (!token) return <Navigate to="/login" />;
  return <Outlet />;
});

export default ProtectedRoute;
