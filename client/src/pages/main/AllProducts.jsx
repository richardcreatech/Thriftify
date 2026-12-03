import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowUpRightFromSquare,
  faEdit,
  faMagnifyingGlass,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";
import market_icon from "../../assets/market_icon.png";
import "../../styles/all_products.css";
import { fetchAllMarketplaceProducts } from "../../config/api.js";

const productLayouts = [
  "feature",
  "standard",
  "standard",
  "portrait",
  "wide",
  "standard",
  "standard",
  "feature",
];

const getProductImage = (product) =>
  product.images?.find((image) => image.is_primary)?.image_url ??
  product.images?.[0]?.image_url ??
  market_icon;

const formatPrice = (price) => `₦${Number(price).toLocaleString("en-NG")}`;

function ProductQuickView({ product, onClose }) {
  const closeButtonRef = useRef(null);
  const panelRef = useRef(null);
  const galleryImages = product.images ?? [];
  const primaryImageIndex = Math.max(
    galleryImages.findIndex((image) => image.is_primary),
    0,
  );
  const [activeImageIndex, setActiveImageIndex] = useState(
    Math.max(primaryImageIndex, 0),
  );
  const activeImage =
    galleryImages[activeImageIndex]?.image_url ?? getProductImage(product);
  const isAvailable = Number(product.quantity) > 0;
  const marketplacePath = product.marketplace?.id
    ? `/main/marketplaces/${product.marketplace.id}`
    : null;

  useEffect(() => {
    const previousFocus = document.activeElement;
    const mainContent = document.getElementById("main_content");
    const previousBodyOverflow = document.body.style.overflow;
    const previousContentOverflow = mainContent?.style.overflowY;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key === "Tab") {
        const focusableElements = panelRef.current?.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        const firstElement = focusableElements?.[0];
        const lastElement = focusableElements?.[focusableElements.length - 1];

        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault();
          lastElement?.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault();
          firstElement?.focus();
        }
      }
    };

    document.body.style.overflow = "hidden";
    if (mainContent) {
      mainContent.style.overflowY = "hidden";
    }
    window.addEventListener("keydown", handleKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      if (mainContent) {
        mainContent.style.overflowY = previousContentOverflow;
      }
      window.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [onClose]);

  return (
    <div
      className="all-products-quick-view-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        ref={panelRef}
        className="all-products-quick-view"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-product-name"
      >
        <header className="quick-view-header">
          <p>Product preview</p>
          <button
            ref={closeButtonRef}
            type="button"
            className="quick-view-close"
            onClick={onClose}
            aria-label="Close product preview"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </header>

        <div className="quick-view-content">
          <div className="quick-view-gallery">
            <div className="quick-view-main-image">
              <img src={activeImage} alt={product.name} />
            </div>
            {galleryImages.length > 1 && (
              <div
                className="quick-view-thumbnails"
                role="group"
                aria-label="Product images"
              >
                {galleryImages.map((image, index) => (
                  <button
                    key={image.id ?? image.image_url}
                    type="button"
                    className={
                      index === activeImageIndex ? "active-thumbnail" : ""
                    }
                    aria-label={`Show product image ${index + 1}`}
                    aria-pressed={index === activeImageIndex}
                    onClick={() => setActiveImageIndex(index)}
                  >
                    <img src={image.image_url} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="quick-view-details">
            <p className="quick-view-marketplace">
              {product.marketplace?.name ?? "Marketplace"}
            </p>
            <h2 id="quick-view-product-name">{product.name}</h2>
            <div className="quick-view-price">{formatPrice(product.price)}</div>
            <p className="quick-view-description">
              {product.description ||
                "No description has been added for this product."}
            </p>

            <dl className="quick-view-metadata">
              <div>
                <dt>Category</dt>
                <dd>
                  <span className="quick-view-metadata-value">
                    {product.category || "Uncategorised"}
                  </span>
                </dd>
              </div>
              <div>
                <dt>Available quantity</dt>
                <dd>
                  <span className="quick-view-metadata-value">
                    {product.quantity ?? "—"}
                  </span>
                </dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  <span
                    className={`quick-view-status ${
                      isAvailable ? "is-available" : "is-out-of-stock"
                    }`}
                  >
                    {isAvailable ? "Available" : "Out of stock"}
                  </span>
                </dd>
              </div>
              {product.condition && (
                <div>
                  <dt>Condition</dt>
                  <dd>
                    <span className="quick-view-metadata-value">
                      {product.condition}
                    </span>
                  </dd>
                </div>
              )}
              {Number(product.review_count) > 0 && (
                <div>
                  <dt>Customer rating</dt>
                  <dd>
                    <span className="quick-view-metadata-value">
                      {product.average_rating} ({product.review_count}{" "}
                      {Number(product.review_count) === 1
                        ? "review"
                        : "reviews"}
                      )
                    </span>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        <footer className="quick-view-actions">
          {marketplacePath ? (
            <>
              <Link
                to={marketplacePath}
                state={{
                  productQuickAction: "edit",
                  productId: product.id,
                }}
                className="quick-view-edit"
              >
                <FontAwesomeIcon icon={faEdit} />
                Edit product
              </Link>
              <Link
                to={marketplacePath}
                state={{
                  productQuickAction: "view",
                  productId: product.id,
                }}
                className="quick-view-full-details"
              >
                View full details
                <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
              </Link>
            </>
          ) : (
            <p role="status">Marketplace actions are unavailable.</p>
          )}
        </footer>
      </section>
    </div>
  );
}

function AllProducts() {
  const [catalogue, setCatalogue] = useState({
    products: [],
    totalProducts: 0,
    marketplaceCounts: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const closeQuickView = useCallback(() => setSelectedProduct(null), []);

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

  const categories = useMemo(
    () =>
      [...new Set(catalogue.products.map((product) => product.category))]
        .filter(Boolean)
        .sort((first, second) => first.localeCompare(second)),
    [catalogue.products],
  );

  const visibleProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const filteredProducts = catalogue.products.filter((product) => {
      const matchesSearch = [
        product.name,
        product.category,
        product.marketplace?.name,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalizedSearch));
      const isAvailable = Number(product.quantity) > 0;

      return (
        matchesSearch &&
        (categoryFilter === "all" || product.category === categoryFilter) &&
        (availabilityFilter === "all" ||
          (availabilityFilter === "available" && isAvailable) ||
          (availabilityFilter === "out" && !isAvailable))
      );
    });

    if (sortBy === "name") {
      return filteredProducts.sort((first, second) =>
        (first.name ?? "").localeCompare(second.name ?? ""),
      );
    }
    if (sortBy === "price-low" || sortBy === "price-high") {
      return filteredProducts.sort((first, second) => {
        const difference = Number(first.price) - Number(second.price);
        return sortBy === "price-low" ? difference : -difference;
      });
    }
    return filteredProducts;
  }, [availabilityFilter, catalogue.products, categoryFilter, search, sortBy]);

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
          <span className="all-products-eyebrow">THRIFTIFY CATALOGUE</span>
          <h1>All products</h1>
          <p>Browse the products listed across your marketplaces.</p>
        </div>
      </header>

      <section className="all-products-toolbar" aria-label="Product filters">
        <label className="all-products-search">
          <FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search products or marketplaces"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search products or marketplaces"
          />
        </label>

        <label className="all-products-filter">
          <span>Category</span>
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label className="all-products-filter">
          <span>Availability</span>
          <select
            value={availabilityFilter}
            onChange={(event) => setAvailabilityFilter(event.target.value)}
            aria-label="Filter by availability"
          >
            <option value="all">All products</option>
            <option value="available">Available</option>
            <option value="out">Out of stock</option>
          </select>
        </label>

        <label className="all-products-filter">
          <span>Sort by</span>
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            aria-label="Sort products"
          >
            <option value="newest">Recently added</option>
            <option value="name">Name A–Z</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>
        </label>
      </section>

      {visibleProducts.length ? (
        <section
          className="all-products-grid"
          aria-label="Products across all marketplaces"
        >
          {visibleProducts.map((product, index) => {
            const isAvailable = Number(product.quantity) > 0;
            const layout = productLayouts[index % productLayouts.length];

            return (
              <button
                type="button"
                key={product.id}
                className={`all-product-card all-product-card--${layout}`}
                onClick={() => setSelectedProduct(product)}
                aria-label={`View ${product.name}, ${formatPrice(product.price)}`}
              >
                <img
                  src={getProductImage(product)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
                <span
                  className={`all-product-status ${
                    isAvailable ? "is-available" : "is-out-of-stock"
                  }`}
                >
                  <span aria-hidden="true" />
                  {isAvailable ? "Available" : "Out of stock"}
                </span>
                <span className="all-product-overlay">
                  <span className="all-product-marketplace">
                    {product.marketplace?.name ?? "Marketplace"}
                  </span>
                  <span className="all-product-name">{product.name}</span>
                  <span className="all-product-price">
                    {formatPrice(product.price)}
                    <FontAwesomeIcon
                      icon={faArrowUpRightFromSquare}
                      aria-hidden="true"
                    />
                  </span>
                </span>
              </button>
            );
          })}
        </section>
      ) : (
        <div className="all-products-empty">
          <p>
            {catalogue.products.length
              ? "No products match your filters."
              : "There are no products in any marketplace yet."}
          </p>
          {catalogue.products.length > 0 &&
            (search || categoryFilter !== "all" || availabilityFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategoryFilter("all");
                  setAvailabilityFilter("all");
                  setSortBy("newest");
                }}
              >
                Clear filters
              </button>
            )}
        </div>
      )}

      {selectedProduct && (
        <ProductQuickView
          product={selectedProduct}
          onClose={closeQuickView}
        />
      )}
    </main>
  );
}

export default AllProducts;
