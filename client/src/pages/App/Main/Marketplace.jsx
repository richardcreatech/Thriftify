import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch,
  faGrip,
  faList,
  faArrowRight,
  faStore,
} from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import "../../../styles/Marketplace.css";

const markets = [
  {
    id: 1,
    name: "The Style Room",
    category: "Fashion & Accessories",
    description: "Discover clothing, statement pieces and everyday essentials.",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800",
    products: 120,
  },
  {
    id: 2,
    name: "Tech Haven",
    category: "Technology",
    description: "Your destination for gadgets, accessories and tech essentials.",
    image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800",
    products: 85,
  },
  {
    id: 3,
    name: "Book Nook",
    category: "Books & Stationery",
    description: "Find your next read, study essentials and creative supplies.",
    image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800",
    products: 64,
  },
  {
    id: 4,
    name: "Glow Space",
    category: "Beauty & Skincare",
    description: "A collection of beauty favourites and self-care essentials.",
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800",
    products: 92,
  },
  {
    id: 5,
    name: "Vanilla Fantasy",
    category: "Lifestyle & Gifts",
    description: "Explore charming finds, lifestyle pieces and thoughtful gifts.",
    image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800",
    products: 48,
  },
];

function Marketplace() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [view, setView] = useState("grid");

  const filteredMarkets = markets.filter((market) =>
    `${market.name} ${market.category} ${market.description}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <section id="markets">

      {/* INTRODUCTION */}
      <div className="markets_intro">
        <span className="markets_eyebrow">EXPLORE THRIFTIFY</span>
        <h1>Find your kind of market.</h1>
        <p>
          Different spaces, different finds. Explore our markets
          and discover something you love.
        </p>
      </div>

      {/* SEARCH AND VIEW OPTIONS */}
      <div className="markets_toolbar">

        <div className="markets_search">
          <FontAwesomeIcon icon={faSearch} />

          <input
            type="search"
            placeholder="Search markets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="markets_view_switch">
          <button
            className={view === "grid" ? "selected" : ""}
            onClick={() => setView("grid")}
            aria-label="Grid view"
            title="Grid view"
          >
            <FontAwesomeIcon icon={faGrip} />
          </button>

          <button
            className={view === "list" ? "selected" : ""}
            onClick={() => setView("list")}
            aria-label="List view"
            title="List view"
          >
            <FontAwesomeIcon icon={faList} />
          </button>
        </div>

      </div>

      {/* MARKET RESULTS */}
      <div className="markets_results">
        <div className="markets_results_heading">
          <h2>Our markets</h2>
          <span>{filteredMarkets.length} markets</span>
        </div>

        <div className={`markets_collection ${view}`}>

          {filteredMarkets.map((market) => (
            <article className="market_item" key={market.id}>

              <div className="market_image">
                <img src={market.image} alt={market.name} />
              </div>

              <div className="market_info">

                <span className="market_category">
                  {market.category}
                </span>

                <h3>{market.name}</h3>

                <p>{market.description}</p>

                <div className="market_bottom">
                  <span className="market_products">
                    <FontAwesomeIcon icon={faStore} />
                    {market.products} products
                  </span>

                  <button onClick={() => navigate(`/app/markets/${market.id}`)} className="market_visit">
                    Explore market
                    <FontAwesomeIcon icon={faArrowRight} />
                  </button>
                </div>

              </div>

            </article>
          ))}

          {filteredMarkets.length === 0 && (
            <div className="markets_empty">
              <FontAwesomeIcon icon={faSearch} />
              <h3>No markets found</h3>
              <p>Try another search term.</p>
            </div>
          )}

        </div>
      </div>

    </section>
  );
}

export default Marketplace;
