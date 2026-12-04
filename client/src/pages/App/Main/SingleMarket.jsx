import { useParams } from "react-router-dom";
import { useState } from "react";
import "../../../styles/SingleMarket.css";


function SingleMarket() {
  const { marketId } = useParams();

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("popular");

  // Temporary market data
  const markets = [
    {
      id: "1",
      name: "The Style Room",
      description: "Discover fashion, accessories and everyday essentials.",
      categories: ["All", "Clothing", "Shoes", "Bags", "Accessories"],
    },
    {
      id: "2",
      name: "Tech Haven",
      description: "Explore gadgets, electronics and tech essentials.",
      categories: ["All", "Phones", "Laptops", "Accessories"],
    },
    {
      id: "3",
      name: "Book Nook",
      description: "Find books, stationery and learning essentials.",
      categories: ["All", "Books", "Stationery"],
    },
  ];

  const market = markets.find(
    (item) => item.id === marketId
  );

  if (!market) {
    return <section id="single_market">Market not found.</section>;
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

        {/* FILTER SIDEBAR */}
        <aside className="market_filters">
          <h3>Filters</h3>

          <div className="filter_group">
            <h4>Categories</h4>

            {market.categories.map((category) => (
              <label key={category}>
                <input
                  type="radio"
                  name="category"
                  value={category}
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

        {/* PRODUCT AREA */}
        <main className="market_products">
          <div className="product_toolbar">
            <div>
              <h2>Discover products</h2>
              <p>Explore what's available in this market.</p>
            </div>
          </div>

          <div className="product_grid">
            {/* Product cards will go here */}
            <p>Your products will appear here.</p>
          </div>
        </main>

      </div>
    </section>
  );
}

export default SingleMarket;
