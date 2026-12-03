import {
  faBoxOpen,
  faEdit,
  faFilter,
  faPlus,
  faSearch,
  faTrashCan,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import market_icon from "../../assets/market_icon.png";
import "../../styles/products.css";
import { API_BASE_URL } from "../../config/api.js";
// import CreateProductModal from "../../components/CreateProductModal";

const categories_box = [
  "Electronics",
  "Fashion",
  "Food",
  "Beauty",
  "Sports",
  "Books",
  "Furniture",
  "Health",
  "Gaming",
  "Other",
];

const getProductImage = (product) =>
  product?.images?.find((image) => image.is_primary)?.image_url ??
  product?.images?.[0]?.image_url ??
  market_icon;

function SingleMarket() {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const { id } = useParams();
  const [market, setMarket] = useState(null);
  const [marketLoadState, setMarketLoadState] = useState({
    id: null,
    status: "loading",
    error: "",
  });
  const [search, setSearch] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [showCategoryFilter, setShowCategoryFilter] = useState(false);
  const isMarketplaceLoaded =
    marketLoadState.id === id && marketLoadState.status === "loaded";
  const marketProducts = isMarketplaceLoaded ? market?.products ?? [] : [];
  const productCategories = [
    ...new Map(
      marketProducts
        .map((product) =>
          typeof product.category === "string" ? product.category.trim() : "",
        )
        .filter(Boolean)
        .map((productCategory) => [
          productCategory.toLowerCase(),
          productCategory,
        ]),
    ).values(),
  ].sort((first, second) => first.localeCompare(second));
  const editCategories = [...new Set([...categories_box, ...productCategories])];
  const [showCreateProduct, setShowCreateProduct] = useState(false);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [category, setCategory] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeTab, setActiveTab] = useState("details");
  const [description, setDescription] = useState("");
  const [condition, setCondition] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const availableProducts = marketProducts.filter(
    (product) => Number(product.quantity) > 0,
  );
  const outOfStockProducts = marketProducts.filter(
    (product) => !(Number(product.quantity) > 0),
  );
  const filteredProducts = marketProducts
    .filter((product) => {
      const searchTerm = search.trim().toLowerCase();
      const matchesSearch =
        !searchTerm ||
        [product.name, product.description].some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(searchTerm),
        );
      const isAvailable = Number(product.quantity) > 0;
      const matchesAvailability =
        availabilityFilter === "all" ||
        (availabilityFilter === "available" && isAvailable) ||
        (availabilityFilter === "out" && !isAvailable);
      const matchesCategory =
        !categoryFilter ||
        String(product.category ?? "")
          .trim()
          .toLowerCase() === categoryFilter.toLowerCase();

      return matchesSearch && matchesAvailability && matchesCategory;
    });

  const [showProductDrawer, setShowProductDrawer] = useState(false);
  const [viewProduct, setViewProduct] = useState(null);
  const productDrawerRef = useRef(null);
  const productDrawerCloseRef = useRef(null);
  const productFilterRef = useRef(null);
  const productFilterCloseRef = useRef(null);
  const productFilterTriggerRef = useRef(null);

  const openProductDrawer = (product) => {
    setViewProduct(product);
    setShowProductDrawer(true);
  };

  const closeProductDrawer = () => {
    setShowProductDrawer(false);
  };

  useEffect(() => {
    if (!showProductDrawer) {
      return;
    }

    const previousFocus = document.activeElement;
    const mainContent = document.getElementById("main_content");
    const previousBodyOverflow = document.body.style.overflow;
    const previousContentOverflow = mainContent?.style.overflowY;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowProductDrawer(false);
        return;
      }

      if (event.key === "Tab") {
        const focusableElements = productDrawerRef.current?.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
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
    productDrawerCloseRef.current?.focus();

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      if (mainContent) {
        mainContent.style.overflowY = previousContentOverflow;
      }
      window.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [showProductDrawer]);

  useEffect(() => {
    if (!showCategoryFilter) {
      return;
    }

    const previousFocus = document.activeElement;
    const mainContent = document.getElementById("main_content");
    const previousBodyOverflow = document.body.style.overflow;
    const previousContentOverflow = mainContent?.style.overflowY;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowCategoryFilter(false);
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusableElements = productFilterRef.current?.querySelectorAll(
        'button:not([disabled])',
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
    };

    document.body.style.overflow = "hidden";
    if (mainContent) {
      mainContent.style.overflowY = "hidden";
    }
    window.addEventListener("keydown", handleKeyDown);
    productFilterCloseRef.current?.focus();

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      if (mainContent) {
        mainContent.style.overflowY = previousContentOverflow;
      }
      window.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [showCategoryFilter]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    URL.revokeObjectURL(imagePreview);
  };

  const handleEditProduct = (product) => {
    setSelectedProduct(product);
    setName(product.name ?? "");
    setDescription(product.description ?? "");
    setPrice(String(product.price ?? ""));
    setQuantity(String(product.quantity ?? ""));
    setCategory(product.category ?? "");
    setCondition(product.condition ?? "");

    setImageFile(null);
    setImagePreview(null);
    setActiveTab("details");
    setShowEditModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      if (!imageFile) {
        throw new Error("Please select a product image.");
      }

      const formData = new FormData();
      formData.append("name", name);
      formData.append("description", description);
      formData.append("price", price);
      formData.append("quantity", quantity);
      formData.append("category", category);
      formData.append("condition", condition);
      formData.append("image", imageFile);

      const response = await fetch(
        `${API_BASE_URL}/market/create_market/${id}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create product.");
      }

      setMarket((prev) => ({
        ...prev,
        products: data.products,
      }));

      setName("");
      setPrice("");
      setQuantity("");
      setCategory("");
      setDescription("");
      setCondition("");
      setImageFile(null);
      setImagePreview(null);
      setShowCreateProduct(false);

      console.log(data.message);
    } catch (err) {
      console.error(err.message);
    }
  };

  const handleDeleteProduct = async () => {
    if (!productToDelete?.id || !id) {
      console.error("Missing marketplace ID or product ID.", {
        marketId: id,
        productId: productToDelete?.id,
      });
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_BASE_URL}/market/delete_product/${id}/product/${productToDelete.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();
      console.log("Delete response:", data);
      console.log("Updated products:", data.products);

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete product.");
      }

      // Replace the displayed products with the updated database result.
      setMarket((prev) => {
        if (!prev) return prev;

        return {
          ...prev,
          products: data.products,
        };
      });

      setShowDeleteModal(false);
      setProductToDelete(null);

      console.log(data.message);
    } catch (err) {
      console.error("Delete product error:", err.message);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();

    if (!selectedProduct) return;

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_BASE_URL}/market/edit_product/${id}/product/${selectedProduct.id}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            description: description.trim(),
            price: Number(price),
            quantity: Number(quantity),
            category,
            condition,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update product.");
      }

      setMarket((prev) => ({
        ...prev,
        products: prev.products.map((product) =>
          product.id === data.product.id ? data.product : product,
        ),
      }));

      setShowEditModal(false);
      setSelectedProduct(null);
      setImageFile(null);
      setImagePreview(null);

      console.log(data.message);
    } catch (err) {
      console.error(err.message);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    setMarketLoadState({ id, status: "loading", error: "" });
    setSearch("");
    setAvailabilityFilter("all");
    setCategoryFilter("");
    setShowCategoryFilter(false);

    const fetchMarket = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          `${API_BASE_URL}/market/market_info/${id}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            signal: controller.signal,
          },
        );
        if (!response.ok) {
          throw new Error("Unable to load this marketplace.");
        }
        const data = await response.json();
        setMarket(data.market);
        setMarketLoadState({ id, status: "loaded", error: "" });
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error(err.message);
          setMarketLoadState({
            id,
            status: "error",
            error: err.message || "Unable to load this marketplace.",
          });
        }
      }
    };

    fetchMarket();

    return () => controller.abort();
  }, [id]);

  console.log(market);

  return (
    <section id="single_market_id">
      <section
        className="inventory_overview"
        aria-label="Inventory overview"
        hidden
      >
        <article className="inventory_metric">
          <span>Total products</span>
          <strong>{marketProducts.length}</strong>
        </article>
        <article className="inventory_metric">
          <span>Available</span>
          <strong>{availableProducts.length}</strong>
        </article>
        <article className="inventory_metric">
          <span>Out of stock</span>
          <strong>{outOfStockProducts.length}</strong>
        </article>
      </section>

      {isMarketplaceLoaded && (
        <button
          type="button"
          className="add_product_fab"
          onClick={() => setShowCreateProduct(true)}
          aria-label="Add product"
        >
          <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
          <span className="add_product_fab_tooltip" aria-hidden="true">
            Add Product
          </span>
        </button>
      )}

      {showCreateProduct && (
        <div className="modal_overlay">
          <section
            className="create_product_modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create_product_title"
            aria-describedby="create_product_description"
          >
            <header className="modal_header">
              <div className="create_product_heading">
                <span className="create_product_eyebrow">
                  MARKETPLACE INVENTORY
                </span>
                <h2 id="create_product_title">Create Product</h2>
                <p id="create_product_description">
                  Add a new item to your marketplace.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCreateProduct(false)}
                aria-label="Close create product dialog"
              >
                ✕
              </button>
            </header>

            <form onSubmit={handleSubmit}>
              <div className="create_product_form_content">
                <section className="create_product_upload">
                  <div className="create_product_image_picker">
                    <input
                      id="create_product_image"
                      className="create_product_file_input"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                    <label htmlFor="create_product_image">
                      {imagePreview ? (
                        <img
                          className="create_product_image_preview"
                          src={imagePreview}
                          alt="Product image preview"
                        />
                      ) : (
                        <span
                          className="create_product_image_placeholder"
                          aria-hidden="true"
                        >
                          +
                        </span>
                      )}
                      <span className="create_product_image_action">
                        {imagePreview ? "Change image" : "Add photo"}
                      </span>
                    </label>
                  </div>
                  <div className="create_product_upload_copy">
                    <span className="create_product_upload_label">
                      Product Image
                    </span>
                    <p>
                      Add a clear photo so shoppers can see what you are
                      selling.
                    </p>
                    <small>
                      {imageFile?.name || "PNG, JPG or WebP"}
                    </small>
                  </div>
                </section>

                <section
                  className="create_product_section"
                  aria-labelledby="create_product_details_heading"
                >
                  <div className="create_product_section_heading">
                    <span>01</span>
                    <h3 id="create_product_details_heading">
                      Product details
                    </h3>
                  </div>

                  <label className="create_product_field">
                    <span>Product name</span>
                    <input
                      type="text"
                      placeholder="Product name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </label>

                  <div className="create_product_field_grid">
                    <label className="create_product_field">
                      <span>Price</span>
                      <input
                        type="number"
                        placeholder="Price (₦)"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        required
                      />
                    </label>

                    <label className="create_product_field">
                      <span>Quantity</span>
                      <input
                        type="number"
                        placeholder="Quantity"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        required
                      />
                    </label>
                    <label className="create_product_field create_product_condition_field">
                      <span>Product Condition</span>
                      <select
                        value={condition}
                        onChange={(e) => setCondition(e.target.value)}
                        required
                      >
                        <option value="">Select condition</option>
                        <option value="new">New</option>
                        <option value="used">Used</option>
                        <option value="refurbished">Refurbished</option>
                      </select>
                    </label>
                  </div>
                </section>

                <section
                  className="create_product_section create_product_section--about"
                  aria-labelledby="create_product_about_heading"
                >
                  <div className="create_product_section_heading">
                    <span>02</span>
                    <h3 id="create_product_about_heading">
                      Category &amp; description
                    </h3>
                  </div>

                  <div className="create_product_category_field">
                    <h4>Select Category</h4>
                    <div
                      className="category_pills"
                      role="group"
                      aria-label="Product category"
                    >
                      {categories_box.map((item) => (
                        <button
                          type="button"
                          key={item}
                          className={
                            category === item
                              ? "category_pill active"
                              : "category_pill"
                          }
                          aria-pressed={category === item}
                          onClick={() => setCategory(item)}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="create_product_field">
                    <span>Product description</span>
                    <textarea
                      placeholder="Product description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </label>
                </section>
              </div>

              <footer className="create_product_footer">
                <button
                  type="button"
                  className="create_product_cancel"
                  onClick={() => setShowCreateProduct(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="submit_product">
                  Create Product
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {showEditModal && (
        <div className="modal_overlay">
          <div
            className="edit_product_modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit_product_title"
          >
            <button
              type="button"
              className="close_modal"
              onClick={() => setShowEditModal(false)}
              aria-label="Close edit product dialog"
            >
              ✕
            </button>

            {/* LEFT SIDE */}
            <section className="product_preview">
              <div className="preview_img">
                {/* <img src={selectedProduct?.imageURL} alt={name} /> */}

                <img
                  src={getProductImage(selectedProduct)}
                  alt={name}
                />
              </div>

              <div className="preview_details">
                <h2 id="edit_product_title">{name || "Edit product"}</h2>

                <h3>₦{price}</h3>

                <p>
                  <strong>Quantity:</strong> {quantity}
                </p>

                <span className="preview_category">{category}</span>
              </div>
            </section>

            {/* RIGHT SIDE */}
            <section className="edit_panel">
              <div className="edit_headers" role="tablist" aria-label="Edit product">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "details"}
                  className={activeTab === "details" ? "active_tab" : ""}
                  onClick={() => setActiveTab("details")}
                >
                  Edit Product Details
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "image"}
                  className={activeTab === "image" ? "active_tab" : ""}
                  onClick={() => setActiveTab("image")}
                >
                  Edit Image
                </button>
              </div>

              {activeTab === "details" && (
                <div className="details_section" role="tabpanel">
                  <label>Product Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />

                  <label>Price</label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />

                  <label>Product Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your product..."
                  />

                  <label>Product Condition</label>
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                    required
                  >
                    <option value="">Select condition</option>
                    <option value="new">New</option>
                    <option value="used">Used</option>
                    <option value="refurbished">Refurbished</option>
                  </select>

                  <label>Quantity</label>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />

                  <label>Category</label>

                  <div className="category_pills">
                    {editCategories.map((item) => (
                      <button
                        key={item}
                        type="button"
                        className={
                          category === item
                            ? "category_pill active"
                            : "category_pill"
                        }
                        onClick={() => setCategory(item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>

                  <button onClick={handleEditSubmit} className="save_changes">
                    Save Changes
                  </button>
                </div>
              )}

              {activeTab === "image" && (
                <div className="image_section" role="tabpanel">
                  <div className="image_upload_box">
                    <div className="image_upload_box">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                      />

                      <p>
                        {imageFile
                          ? imageFile.name
                          : "Choose a new image for this product."}
                      </p>

                      <img
                        src={imagePreview ?? getProductImage(selectedProduct)}
                        alt={name}
                        className="edit_image_preview"
                      />
                    </div>

                    <button
                      type="button"
                      disabled={!imageFile}
                      onClick={() => {
                        // We'll connect this to the image-update endpoint.
                      }}
                    >
                      Update Image
                    </button>

                    <p>Choose an image to preview it.</p>
                  </div>

                  <button disabled>Update Image (Coming Soon)</button>
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="modal_overlay">
          <div
            className="delete_modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete_product_title"
            aria-describedby="delete_product_description"
          >
            <div className="delete_modal_icon" aria-hidden="true">
              <FontAwesomeIcon icon={faTrashCan} />
            </div>
            <h2 id="delete_product_title">Delete product?</h2>

            <p id="delete_product_description">
              Are you sure you want to delete
              <strong> {productToDelete?.name}</strong>?
              <span className="delete_warning">
                This action cannot be undone.
              </span>
            </p>

            <div className="delete_buttons">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="delete_btn"
                onClick={handleDeleteProduct}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <section id="display_my_products">
        {marketLoadState.id !== id || marketLoadState.status === "loading" ? (
          <p className="products_loading_state" role="status">
            Loading marketplace products…
          </p>
        ) : marketLoadState.status === "error" ? (
          <p className="products_loading_state" role="alert">
            {marketLoadState.error}
          </p>
        ) : marketProducts.length === 0 ? (
          <div className="products_workspace products_workspace--empty">
            <div className="products_first_item_state">
              <div className="products_empty_illustration" aria-hidden="true">
                <FontAwesomeIcon icon={faBoxOpen} />
                <span />
              </div>
              <p className="products_empty_eyebrow">A fresh start</p>
              <h3>Your marketplace is waiting for its first product.</h3>
              <p className="products_empty_description">
                Add something you love selling and it will appear here, ready
                for shoppers to discover.
              </p>
              <button
                type="button"
                className="add_product_button products_empty_cta"
                onClick={() => setShowCreateProduct(true)}
              >
                <FontAwesomeIcon icon={faPlus} />
                <span>Add your first product</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="products_workspace">
            <div className="products_results">
              <div className="product_toolbar">
                <div className="product_toolbar_filters">
                  <button
                    ref={productFilterTriggerRef}
                    type="button"
                    className="product_filter_trigger"
                    aria-label={
                      categoryFilter
                        ? `Filter products, ${categoryFilter} selected`
                        : "Filter products by category"
                    }
                    aria-expanded={showCategoryFilter}
                    aria-controls="product_category_filter_panel"
                    onClick={() => setShowCategoryFilter(true)}
                  >
                    <FontAwesomeIcon icon={faFilter} aria-hidden="true" />
                    <span>Filter</span>
                    {categoryFilter && (
                      <span className="product_filter_active_count" aria-hidden="true">
                        1
                      </span>
                    )}
                  </button>

                  <div
                    className="inventory_status_tabs"
                    role="group"
                    aria-label="Filter by inventory status"
                  >
                    {[
                      { label: "All", value: "all" },
                      { label: "In Stock", value: "available" },
                      { label: "Out of Stock", value: "out" },
                    ].map((option) => (
                      <button
                        type="button"
                        key={option.value}
                        className={
                          availabilityFilter === option.value ? "selected" : ""
                        }
                        aria-pressed={availabilityFilter === option.value}
                        onClick={() => setAvailabilityFilter(option.value)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="product_toolbar_actions">
                  <label className="my_search">
                    <FontAwesomeIcon icon={faSearch} />
                    <input
                      type="search"
                      placeholder="Search products..."
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      aria-label="Search products in this marketplace"
                    />
                  </label>
                </div>
              </div>

              <div
                className={`product_filter_layer${showCategoryFilter ? " is-open" : ""}`}
                role="presentation"
                aria-hidden={!showCategoryFilter}
                inert={!showCategoryFilter}
                onClick={(event) => {
                  if (event.target === event.currentTarget) {
                    setShowCategoryFilter(false);
                  }
                }}
              >
                <aside
                  ref={productFilterRef}
                  id="product_category_filter_panel"
                  className="product_filter_panel"
                  role="dialog"
                  aria-modal={showCategoryFilter ? "true" : undefined}
                  aria-labelledby="product_filter_heading"
                  onClick={(event) => event.stopPropagation()}
                >
                  <header className="product_filter_header">
                    <div>
                      <span className="product_filter_eyebrow">YOUR INVENTORY</span>
                      <h2 id="product_filter_heading">Filter products</h2>
                    </div>
                    <button
                      ref={productFilterCloseRef}
                      type="button"
                      className="product_filter_close"
                      aria-label="Close product filters"
                      onClick={() => setShowCategoryFilter(false)}
                    >
                      <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
                    </button>
                  </header>

                  <div className="product_filter_content">
                    <div className="product_filter_group_heading">
                      <h3>Category</h3>
                      <span>{productCategories.length} available</span>
                    </div>
                    <div
                      className="product_filter_category_list"
                      role="group"
                      aria-label="Filter products by category"
                    >
                      <button
                        type="button"
                        className={`product_filter_category${categoryFilter ? "" : " is-selected"}`}
                        aria-pressed={!categoryFilter}
                        onClick={() => setCategoryFilter("")}
                      >
                        <span className="product_filter_radio" aria-hidden="true" />
                        <span className="product_filter_category_name">
                          All products
                        </span>
                        <span className="product_filter_category_count">
                          {marketProducts.length}
                        </span>
                      </button>
                      {productCategories.map((productCategory) => {
                        const categoryCount = marketProducts.filter(
                          (product) =>
                            String(product.category ?? "")
                              .trim()
                              .toLowerCase() === productCategory.toLowerCase(),
                        ).length;
                        const isSelected =
                          categoryFilter.toLowerCase() ===
                          productCategory.toLowerCase();

                        return (
                          <button
                            type="button"
                            key={productCategory}
                            className={`product_filter_category${isSelected ? " is-selected" : ""}`}
                            aria-pressed={isSelected}
                            onClick={() => setCategoryFilter(productCategory)}
                          >
                            <span
                              className="product_filter_radio"
                              aria-hidden="true"
                            />
                            <span className="product_filter_category_name">
                              {productCategory}
                            </span>
                            <span className="product_filter_category_count">
                              {categoryCount}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <footer className="product_filter_footer">
                    <button
                      type="button"
                      className="product_filter_reset"
                      disabled={!categoryFilter}
                      onClick={() => setCategoryFilter("")}
                    >
                      Clear category
                    </button>
                    <button
                      type="button"
                      className="product_filter_done"
                      onClick={() => setShowCategoryFilter(false)}
                    >
                      Done
                    </button>
                  </footer>
                </aside>
              </div>

              {filteredProducts.length > 0 ? (
                <>
                  <p className="products_result_count" aria-live="polite">
                    Showing {filteredProducts.length} of {marketProducts.length}{" "}
                    products
                  </p>
                  <section id="all_my_products">
                    {filteredProducts.map((product, index) => {
                      const isAvailable = Number(product.quantity) > 0;
                      const formattedPrice = Number(product.price).toLocaleString(
                        "en-NG",
                      );
                      const cardLayout =
                        index % 6 === 0
                          ? "my_product--feature"
                          : index % 6 === 3
                            ? "my_product--portrait"
                            : "my_product--standard";

                      return (
                        <article
                          key={product.id}
                          className={`my_product ${cardLayout}`}
                        >
                          <button
                            type="button"
                            className="product_image_button"
                            onClick={() => openProductDrawer(product)}
                            aria-haspopup="dialog"
                            aria-label={`View details for ${product.name}, ₦${formattedPrice}, ${
                              isAvailable ? "In stock" : "Out of stock"
                            }`}
                          >
                            <img src={getProductImage(product)} alt="" />
                            <div className="product_image_overlay">
                              <span
                                className={`product_image_status product_availability ${
                                  isAvailable ? "available" : "out_of_stock"
                                }`}
                              >
                                {isAvailable ? "In stock" : "Out of stock"}
                              </span>
                              <div className="product_image_copy">
                                <span className="product_card_category">
                                  {product.category || "Uncategorised"}
                                </span>
                                <span className="product_name">
                                  {product.name}
                                </span>
                                <span className="product_price">
                                  ₦{formattedPrice}
                                </span>
                                <span className="product_stock">
                                  {isAvailable
                                    ? `${product.quantity} in stock`
                                    : "No units available"}
                                </span>
                              </div>
                            </div>
                          </button>
                        </article>
                      );
                    })}
                  </section>
                </>
              ) : (
                <div className="products_no_results">
                  <h3>No products found</h3>
                  <p>
                    Try changing your search, category, or inventory selection
                    to see more products.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setAvailabilityFilter("all");
                      setCategoryFilter("");
                    }}
                  >
                    Clear search and filters
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
      {showProductDrawer && viewProduct && (
        <div className="product_drawer_overlay" onClick={closeProductDrawer}>
          <aside
            ref={productDrawerRef}
            className="product_drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer_product_name"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="product_drawer_header">
              <span>PRODUCT DETAILS</span>

              <button
                ref={productDrawerCloseRef}
                type="button"
                className="drawer_close"
                onClick={closeProductDrawer}
                aria-label="Close product details"
              >
                &times;
              </button>
            </header>

            <div className="product_drawer_content">
              <div className="drawer_product_image">
                <img
                  src={getProductImage(viewProduct)}
                  alt={viewProduct.name}
                />
              </div>

              <div className="drawer_product_info">
                <span className="drawer_category">
                  {viewProduct.category || "Uncategorised"}
                </span>

                <h2 id="drawer_product_name">{viewProduct.name}</h2>

                <p className="drawer_price">
                  ₦{Number(viewProduct.price).toLocaleString("en-NG")}
                </p>

                <div className="drawer_divider" />

                <div className="drawer_field">
                  <span>Available quantity</span>
                  <strong>{viewProduct.quantity ?? "—"}</strong>
                </div>

                <div className="drawer_field">
                  <span>Status</span>
                  <strong
                    className={`product_availability ${
                      Number(viewProduct.quantity) > 0
                        ? "available"
                        : "out_of_stock"
                    }`}
                  >
                    {Number(viewProduct.quantity) > 0
                      ? "Available"
                      : "Out of stock"}
                  </strong>
                </div>

                <div className="drawer_field">
                  <span>Condition</span>
                  <strong>{viewProduct.condition || "—"}</strong>
                </div>

                <div className="drawer_description">
                  <h3>Description</h3>

                  <p>
                    {viewProduct.description ||
                      "No description has been added for this product."}
                  </p>
                </div>
              </div>
            </div>

            <footer className="product_drawer_footer">
              <button
                type="button"
                className="drawer_edit_button"
                onClick={() => {
                  closeProductDrawer();
                  handleEditProduct(viewProduct);
                }}
              >
                <FontAwesomeIcon icon={faEdit} />
                Edit product
              </button>

              <button
                type="button"
                className="drawer_delete_button"
                onClick={() => {
                  setProductToDelete(viewProduct);
                  closeProductDrawer();
                  setShowDeleteModal(true);
                }}
              >
                <FontAwesomeIcon icon={faTrashCan} />
                Delete product
              </button>

              <button
                type="button"
                className="drawer_done_button"
                onClick={closeProductDrawer}
              >
                Done
              </button>
            </footer>
          </aside>
        </div>
      )}
    </section>
  );
}

export default SingleMarket;
