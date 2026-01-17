import { useSelector } from "react-redux";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import React from "react";
import "react-toastify/dist/ReactToastify.css";
import AllTransactions from "../pages/AllTransactions";
import AddFirm from "../components/AddFirm";
import EditFirm from "../components/EditFirm";
import ViewFirmTransactions from "../pages/ViewFirmTransactions";
import AddTransaction from "../pages/AddTransaction";
import AllFirms from "../pages/AllFirms";
import EditTransaction from "../pages/EditTransaction";
import Login from "../pages/Auth/Login";
import Register from "../pages/Auth/Register";
import ProtectedRoute from "../components/ProtectedRoute";
import Profile from "../pages/Profile";
import AppLayout from "../layout/AppLayout";
import { RootState } from "../redux/store";
import Bill from "../pages/Bill";
import Inventory from "../pages/Inventory";

const AppRouter = (): React.ReactElement => {
  // Get the user token from the Redux store
  const token = useSelector((state: RootState) => state.user.token);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        <Route
          path="/"
          element={token ? <AppLayout /> : <Navigate to="/login" />}
        >
          <Route path="/" element={<ProtectedRoute />}>
            <Route path="/profile" element={<Profile />} />
            <Route path="/all-transactions" element={<AllTransactions />} />
            <Route path="/" element={<AllFirms />} />
            <Route path="/firm/add-firm" element={<AddFirm />} />
            <Route path="/bill" element={<Bill />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/firm/edit-firm/:id" element={<EditFirm />} />
            <Route path="/firm/:id" element={<ViewFirmTransactions />} />
            <Route
              path="/firm/add-transaction/:id?"
              element={<AddTransaction />}
            />
            <Route
              path="/firm/edit-transaction/:id"
              element={<EditTransaction />}
            />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
