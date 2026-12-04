import { Routes, Route, Navigate } from "react-router-dom";
import Auth from "./pages/Auth/Auth";
import Login from "./pages/Auth/Login";
import SignUp from "./pages/Auth/SignUp";
import Main from "./pages/App/Main";
import Dashboard from "./pages/App/Main/Dashboard";
import Marketplace from "./pages/App/Main/Marketplace";
import SingleMarket from "./pages/App/Main/SingleMarket";
import Carts from "./pages/App/Main/Carts";

export default function App() {
  return (
    <Routes>
      {/* Auth is the shared layout; Login/SignUp render inside it */}
      <Route element={<Auth />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
      </Route>

      <Route path="/app" element={<Main />}>
        <Route index element={<Dashboard />} />
        <Route path="markets" element={<Marketplace />} />
        <Route path="/app/markets/:marketId" element={<SingleMarket />} />
        <Route path="carts" element={<Carts />} />
        {/* 
        <Route path="wishlist" element={<Wishlist />} />
        <Route path="profile" element={<Profile />} />
        <Route path="settings" element={<Settings />} /> */}
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
