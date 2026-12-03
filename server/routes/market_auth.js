const express = require("express");
const market_routes = express.Router();

const {upload} = require("../middleware/uploads")
const { create_a_market } = require("../controller/market_creation");
const { authMiddle } = require("../middleware/authMiddle");
const { getMarketplaces } = require("../controller/get_markets");
const { delete_market } = require("../controller/delete_market");
const { getMarketInfo } = require("../controller/get_market_info");
const { getAllProducts } = require("../controller/get_all_products");
const { createProduct } = require("../controller/createProduct");
const { edit_product } = require("../controller/editProduct");
const { delete_product } = require("../controller/deletProduct");
const {
  get_market_performance,
} = require("../controller/getMarketPerformance");

market_routes.get("/get_market", authMiddle, getMarketplaces);
market_routes.get("/all_products", authMiddle, getAllProducts);
market_routes.post("/make", authMiddle,upload.single("logo"), create_a_market);
market_routes.get("/market_info/:marketId", authMiddle, getMarketInfo);
market_routes.get("/market_performance", authMiddle, get_market_performance);
market_routes.post("/create_market/:marketId", authMiddle, upload.single("image"),createProduct);
market_routes.patch(
  "/edit_product/:marketId/product/:productId",
  authMiddle,
  upload.array("images"),
  edit_product,
);
market_routes.delete(
  "/delete_product/:marketId/product/:productId",
  authMiddle,
  delete_product,
);
market_routes.delete("/delete_market/:marketId", authMiddle, delete_market);

module.exports = { market_routes };
