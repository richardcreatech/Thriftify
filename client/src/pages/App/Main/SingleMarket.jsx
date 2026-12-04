import { useParams } from "react-router-dom";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCartPlus } from "@fortawesome/free-solid-svg-icons";
import { markets } from "../../../data/marketData";
import useCart from "../../../context/useCart";
import "../../../styles/SingleMarket.css";

function SingleMarket() {
  const { marketId } = useParams();
  const { addToCart } = useCart();

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("popular");

  const market = markets.find((item) => item.id === marketId);

  if (!market) {
    return <section id="single_market">Market not found.</section>;
  }

  // Filter products by category
  let displayedProducts = [...market.products];

  if (selectedCategory !== "All") {
    displayedProducts = displayedProducts.filter(
      (product) => product.category === selectedCategory
    );
  }

  // Sort products
  if (sortBy === "low") {
    displayedProducts.sort((a, b) => a.price - b.price);
  } else if (sortBy === "high") {
    displayedProducts.sort((a, b) => b.price - a.price);
  } else if (sortBy === "newest") {
    displayedProducts.sort(
      (a, b) => new Date(b.dateAdded) - new Date(a.dateAdded)
    );
  } else if (sortBy === "popular") {
    displayedProducts.sort((a, b) => b.popularity - a.popularity);
  }

  return (
    <section id="single_market">
      <header className="market_heading">
        <div>
          <p className="market_label">EXPLORE MARKET</p>
          <h1>{market.name}</h1>
          <p>{market.description}</p>
        </div>
      </header>

      <div className="market_content">
        <aside className="market_filters">
          <h3>Filters</h3>

          <div className="filter_group">
            <h4>Categories</h4>

            {market.categories.map((category) => (
              <label key={category}>
                <input
                  type="radio"
                  name="category"
                  checked={selectedCategory === category}
                  onChange={() => setSelectedCategory(category)}
                />
                {category}
              </label>
            ))}
          </div>

          <div className="filter_group">
            <h4>Sort by</h4>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="popular">Most popular</option>
              <option value="newest">Newest arrivals</option>
              <option value="low">Price: Low to high</option>
              <option value="high">Price: High to low</option>
            </select>
          </div>
        </aside>

        <main className="market_products">
          <div className="product_toolbar">
            
          </div>

          <div className="product_grid">
            {displayedProducts.length > 0 ? (
              displayedProducts.map((product) => (
                <article className="market_product" key={product.id}>
                  <img src={product.image} alt={product.name} />

                  <div className="market_product_info">
                    <span>{product.category}</span>
                    <h3>{product.name}</h3>
                    <p>₦{product.price.toLocaleString("en-NG")}</p>
                    <small>{product.seller}</small>
                    <button
                      className="add_to_cart_button"
                      onClick={() =>
                        addToCart({
                          ...product,
                          marketId: market.id,
                          marketName: market.name,
                        })
                      }
                    >
                      <FontAwesomeIcon icon={faCartPlus} />
                      Add to cart
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <p>No products found in this category.</p>
            )}
          </div>
        </main>
      </div>
    </section>
  );
}

export default SingleMarket;
