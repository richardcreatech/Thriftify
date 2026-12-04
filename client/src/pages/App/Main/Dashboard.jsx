import  { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch,
  faChevronLeft,
  faChevronRight,
  faHeart,
  faArrowRight,
} from "@fortawesome/free-solid-svg-icons";

import "../../../styles/Dashboard.css";

const banners = [
  {
    eyebrow: "THE STYLE EDIT",
    title: "A little something\nfor your wardrobe.",
    description: "Discover pieces that make every outfit feel like you.",
    button: "Explore fashion",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1000",
    background: "#F3E9F7",
  },
  {
    eyebrow: "FIND YOUR NEXT FAVOURITE",
    title: "Good finds.\nBetter prices.",
    description: "Unique finds and everyday essentials, all in one place.",
    button: "Start exploring",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000",
    background: "#F8EDE5",
  },
  {
    eyebrow: "A LITTLE GLOW UP",
    title: "Your next\nbeauty obsession.",
    description: "Explore the little things that make you feel special.",
    button: "Discover more",
    image:
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1000",
    background: "#F8EAF0",
  },
];

const products = [
  {
    id: 1,
    name: "Everyday Classic Tote",
    category: "Accessories",
    price: 18500,
    seller: "The Style Room",
    image:
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600",
  },
  {
    id: 2,
    name: "Minimalist Wristwatch",
    category: "Accessories",
    price: 32000,
    seller: "The Style Room",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
  },
  {
    id: 3,
    name: "Essential White Sneakers",
    category: "Footwear",
    price: 27000,
    seller: "The Style Room",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
  },
  {
    id: 4,
    name: "Soft Everyday Handbag",
    category: "Bags",
    price: 24000,
    seller: "The Style Room",
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600",
  },
];

function Dashboard() {
  const [activeBanner, setActiveBanner] = useState(0);
  const [search, setSearch] = useState("");
  const [wishlist, setWishlist] = useState([]);

  const currentBanner = banners[activeBanner];

  const nextBanner = () => {
    setActiveBanner((prev) => (prev + 1) % banners.length);
  };

  const previousBanner = () => {
    setActiveBanner((prev) =>
      (prev - 1 + banners.length) % banners.length
    );
  };

  const toggleWishlist = (id) => {
    setWishlist((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.category} ${product.seller}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <section id="dashboard_pg">

      {/* Promotional Carousel */}
      <section className="promo_carousel">

        <div
          className="promo_content"
          style={{ backgroundColor: currentBanner.background }}
        >
          <div className="promo_text">
            <span className="promo_eyebrow">
              {currentBanner.eyebrow}
            </span>

            <h1>
              {currentBanner.title}
            </h1>

            <p>{currentBanner.description}</p>

            <button className="promo_button">
              {currentBanner.button}
              <FontAwesomeIcon icon={faArrowRight} />
            </button>
          </div>

          <div className="promo_image">
            <img
              src={currentBanner.image}
              alt={currentBanner.eyebrow}
            />
          </div>
        </div>

        <div className="carousel_controls">

          <div className="carousel_dots">
            {banners.map((banner, index) => (
              <button
                key={index}
                aria-label={`Go to slide ${index + 1}`}
                className={`carousel_dot ${
                  activeBanner === index ? "active" : ""
                }`}
                onClick={() => setActiveBanner(index)}
              />
            ))}
          </div>

          <div className="carousel_arrows">
            <button onClick={previousBanner} aria-label="Previous slide">
              <FontAwesomeIcon icon={faChevronLeft} />
            </button>

            <button onClick={nextBanner} aria-label="Next slide">
              <FontAwesomeIcon icon={faChevronRight} />
            </button>
          </div>

        </div>
      </section>

      {/* Product Discovery */}
      <section className="discovery_section">

        <div className="discovery_header">
          <div>
            <span className="section_eyebrow">THE MARKETPLACE</span>
            <h2>Find your next favourite.</h2>
            <p>A few good finds we think you'll love.</p>
          </div>

          <div className="product_search">
            <FontAwesomeIcon icon={faSearch} />
            <input
              type="search"
              placeholder="Find something..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Product Grid */}
        <div className="product_grid">

          {filteredProducts.map((product) => (
            <article className="product_item" key={product.id}>

              <div className="product_image">
                <img src={product.image} alt={product.name} />

                <button
                  className={`wishlist_button ${
                    wishlist.includes(product.id) ? "selected" : ""
                  }`}
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                >
                  <FontAwesomeIcon icon={faHeart} />
                </button>
              </div>

              <div className="product_details">
                <span className="product_category">
                  {product.category}
                </span>

                <h3>{product.name}</h3>

                <span className="product_seller">
                  {product.seller}
                </span>

                <strong className="product_price">
                  ₦{product.price.toLocaleString("en-NG")}
                </strong>
              </div>

            </article>
          ))}

          {filteredProducts.length === 0 && (
            <div className="empty_products">
              <h3>No products found</h3>
              <p>Try searching for something else.</p>
            </div>
          )}

        </div>

      </section>

    </section>
  );
}

export default Dashboard;
