import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faShieldHeart } from "@fortawesome/free-solid-svg-icons";
import { useOutletContext } from "react-router-dom";

function ProfileOverview() {
  const { user, onEditProfile } = useOutletContext();

  return (
    <>
      <div className="profile_edit_header">
        <h1>My Profile</h1>
        <button type="button" onClick={onEditProfile}>
          Edit profile
        </button>
      </div>
      <div id="layer_2">
        <article className="my_info">
          <h2>Total Products</h2>
          <h1>{user.totalProducts ?? "—"}</h1>
        </article>
        <article className="my_info">
          <h2>Total Sales</h2>
          <h1>{user.totalSales ?? "—"}</h1>
        </article>
        <article className="my_info">
          <h2>My Markets</h2>
          <h1>{user.marketplaces ?? "—"}</h1>
        </article>
      </div>
      <div id="layer_1">
        <article>
          <img
            src={user.avatar || "https://shorturl.at/KFqta"}
            width={70}
            alt={`${user.storeName || "Store"} profile`}
          />
        </article>
        <article className="verified">
          <h2>{user.username || "Your username"}</h2>
          <small>
            {user.verified && <FontAwesomeIcon icon={faShieldHeart} />}{" "}
            {user.storeName || "Your store"}
          </small>
          <p>{user.bio || "Add a short introduction to your profile."}</p>
        </article>
        <article className="payment_card">
          <div className="atm_card">
            <div className="atm_card__shine" />
            <div className="atm_card__shine atm_card__shine--2" />
            <div className="atm_card__top">
              <span className="atm_card__bank">
                {user.bankDetails?.bankName}
              </span>
              <div className="atm_card__logo">
                <div className="atm_card__logo_inner" />
              </div>
            </div>
            <div className="atm_card__mid">
              <div className="atm_chip">
                <div className="atm_chip__row" />
                <div className="atm_chip__row atm_chip__row--split">
                  <div className="atm_chip__cell" />
                  <div className="atm_chip__gap" />
                  <div className="atm_chip__cell" />
                </div>
                <div className="atm_chip__row" />
              </div>
              <span className="atm_card__number">
                {user.bankDetails?.accountNumber}
              </span>
            </div>
            <div className="atm_card__bottom">
              <div>
                <p className="atm_card__holder_label">Card holder</p>
                <p className="atm_card__holder_name">
                  {user.bankDetails?.accountName}
                </p>
              </div>
              {user.verified && (
                <div className="atm_card__status">
                  <span className="atm_card__status_dot" />
                  <span className="atm_card__status_text">Verified</span>
                </div>
              )}
            </div>
          </div>
        </article>
      </div>
    </>
  );
}

export default ProfileOverview;
