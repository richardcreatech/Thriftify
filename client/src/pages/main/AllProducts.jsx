import React, { useEffect, useState } from "react";
import market_icon from "../../assets/market_icon.png";
import "../../styles/all_products.css";
import { fetchAllMarketplaceProducts } from "../../config/api.js";

const getProductImage = (product) =>
  product.images?.find((image) => image.is_primary)?.image_url ??
  product.images?.[0]?.image_url ??
  market_icon;

function AllProducts() {
  const [catalogue, setCatalogue] = useState({
    products: [],
    totalProducts: 0,
    marketplaceCounts: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      try {
        const data = await fetchAllMarketplaceProducts(
          localStorage.getItem("token"),
        );

        if (active) {
          setCatalogue(data);
          setError("");
        }
      } catch (fetchError) {
        if (active) {
          setError(fetchError.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadProducts();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <main className="all-products-page">Loading all products...</main>;
  }

  if (error) {
    return (
      <main className="all-products-page" role="alert">
        <h1>Products are unavailable</h1>
        <p>{error}</p>
      </main>
    );
  }

  return (
    <main className="all-products-page">
      <header className="all-products-header">
        <div>
          <p className="all-products-eyebrow">THRIFTIFY CATALOGUE</p>
          <h1>All products</h1>
          <p>Products listed across every marketplace on Thriftify.</p>
        </div>
        <div className="all-products-total">
          <span>Total products</span>
          <strong>{catalogue.totalProducts}</strong>
        </div>
      </header>

      <section
        className="marketplace-product-counts"
        aria-labelledby="marketplace-counts-title"
      >
        <h2 id="marketplace-counts-title">Products by marketplace</h2>
        {catalogue.marketplaceCounts.length ? (
          <ul>
            {catalogue.marketplaceCounts.map((marketplace) => (
              <li key={marketplace.marketplaceId}>
                <span>{marketplace.marketplaceName}</span>
                <strong>{marketplace.productCount}</strong>
              </li>
            ))}
          </ul>
        ) : (
          <p>No marketplaces are available yet.</p>
        )}
      </section>

      {catalogue.products.length ? (
        <section
          className="all-products-grid"
          aria-label="Products across all marketplaces"
        >
          {catalogue.products.map((product) => (
            <article className="all-product-card" key={product.id}>
              <img src={getProductImage(product)} alt={product.name} />
              <div className="all-product-details">
                <p className="all-product-marketplace">
                  {product.marketplace?.name ?? "Marketplace"}
                </p>
                <h2>{product.name}</h2>
                <p>{product.category}</p>
                <div className="all-product-meta">
                  <strong>
                    ₦{Number(product.price).toLocaleString("en-NG")}
                  </strong>
                  <span>{product.quantity} in stock</span>
                </div>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <p className="all-products-empty">
          There are no products in any marketplace yet.
        </p>
      )}
    </main>
  );
}

export default AllProducts;
