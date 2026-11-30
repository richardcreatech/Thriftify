import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { API_BASE_URL } from "../../../config/api.js";
import "../../../styles/profile_page.css";
import ProfileEditDialog from "./ProfileEditDialog.jsx";

function ProfileLayout() {
  const [user, setUser] = useState({});
  const [profileError, setProfileError] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    async function getSellerProfile() {
      try {
        const response = await fetch(`${API_BASE_URL}/auth/get_seller_profile`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to retrieve seller profile.");
        }

        const seller = data.seller;
        setUser({
          storeName: seller.display_name,
          username: seller.username,
          bio: seller.bio,
          location: seller.country,
          verified: seller.is_verified,
          avatar: seller.profile_picture_url,
          totalProducts: seller.total_products,
          totalSales: seller.total_sales,
          phoneNumber: seller.phone_number,
          marketplaces: seller.marketplace_count,
          bankDetails: {
            bankName: seller.bank_name,
            accountName: seller.account_name,
            accountNumber: seller.account_number,
          },
          status: seller.status,
        });
      } catch (error) {
        console.error("Get seller profile error:", error);
        setProfileError(error.message || "Failed to retrieve seller profile.");
      }
    }

    getSellerProfile();
  }, []);

  const updateProfile = (seller) => {
    setUser((currentUser) => ({
      ...currentUser,
      username: seller.username ?? currentUser.username,
      bio: seller.bio ?? currentUser.bio,
      phoneNumber: seller.phone_number ?? currentUser.phoneNumber,
      location: seller.country ?? currentUser.location,
      avatar: seller.profile_picture_url ?? currentUser.avatar,
    }));
  };

  const updateProfilePhoto = (avatar) => {
    setUser((currentUser) => ({ ...currentUser, avatar }));
  };

  return (
    <section id="profile_page">
      <div className="profile_section_content">
        {profileError && (
          <p className="profile_error" role="alert">
            {profileError}
          </p>
        )}
        <Outlet
          context={{
            user,
            onEditProfile: () => setIsEditing(true),
            onPhotoUpdated: updateProfilePhoto,
          }}
        />
      </div>
      <ProfileEditDialog
        user={user}
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        onSaved={updateProfile}
      />
    </section>
  );
}

export default ProfileLayout;
