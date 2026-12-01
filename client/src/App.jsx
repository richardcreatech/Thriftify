import React from "react";
import AuthHeader from "./components/AuthHeader";
import Auth from "./pages/auth/Auth";
import LoginForm from "./components/LoginForm";
import Home from "./pages/main/Home";
import { Routes, Route } from "react-router-dom";
import Dashboard from "./pages/main/Dashboard";
import ProfileLayout from "./pages/main/profile/ProfileLayout";
import ProfileOverview from "./pages/main/profile/ProfileOverview";
import PersonalInformation from "./pages/main/profile/PersonalInformation";
import ChangeProfilePhoto from "./pages/main/profile/ChangeProfilePhoto";
import ProfileSettings from "./pages/main/profile/ProfileSettings";
import PasswordSecurity from "./pages/main/profile/PasswordSecurity";
import Performance from "./pages/main/Performance";
import Revenue from "./pages/main/Revenue";
import Orders from "./pages/main/Orders";
import Reviews from "./pages/main/Reviews";
import Marketplaces from "./pages/main/Marketplaces";
import SingleMarket from "./pages/main/SingleMarket";
import AllProducts from "./pages/main/AllProducts";
import SignUp from "./pages/auth/SignUp";
import Email from "./pages/auth/verification/Email";
import Verification from "./pages/auth/verification/Verification";
import Password from "./pages/auth/verification/Password";
import Name from "./pages/auth/verification/Name";
import Username from "./pages/auth/verification/Username";
import Profile_Creation from "./pages/auth/verification/Profile_Creation";

function App() {
  return (
    <Routes>
      <Route index element={<Auth />} />
      <Route path="/signin" element={<Auth />} />
      <Route path="/onboarding" element={<SignUp />}>
        <Route index element={<Email />} />
        <Route path="verify" element={<Verification />} />
        <Route path="password" element={<Password />} />
        <Route path="username" element={<Username />} />
        <Route path="name" element={<Name />} />
        <Route path="profile" element={<Profile_Creation />} />
      </Route>

      <Route path="/main" element={<Home />}>
        {/* <Route index element={<Dashboard />} /> */}
        <Route path="" element={<Marketplaces />} />
        <Route path="products" element={<AllProducts />} />
        <Route path="marketplaces/:id" element={<SingleMarket />} />
        <Route path="revenue" element={<Revenue />} />
        <Route path="profile" element={<ProfileLayout />}>
          <Route index element={<ProfileOverview />} />
          <Route path="personal" element={<PersonalInformation />} />
          <Route path="photo" element={<ChangeProfilePhoto />} />
          <Route path="settings" element={<ProfileSettings />} />
          <Route path="security" element={<PasswordSecurity />} />
        </Route>
        <Route path="performance" element={<Performance />} />
        <Route path="orders" element={<Orders />} />
        <Route path="reviews" element={<Reviews />} />
      </Route>
    </Routes>
  );
}

export default App;
