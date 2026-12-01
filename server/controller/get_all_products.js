const pool = require("../model/db");
const { productDetailsSelect } = require("../model/productDetailsSelect");

const getAllProducts = async (req, res) => {
  try {
    const result = await pool.query(`
      WITH marketplace_counts AS (
        SELECT
          m.id AS marketplace_id,
          m.name AS marketplace_name,
          COUNT(p.id)::int AS product_count
        FROM markets m
        LEFT JOIN products p ON p.market_id = m.id
        GROUP BY m.id, m.name
      ),
      product_rows AS (
        SELECT
          ${productDetailsSelect},
          json_build_object(
            'id', m.id,
            'name', m.name,
            'description', m.description,
            'logo', m.logo
          ) AS marketplace
        FROM products p
        JOIN markets m ON m.id = p.market_id
      )
      SELECT
        COALESCE(
          (
            SELECT json_agg(
              to_jsonb(pr)
              ORDER BY pr.created_at DESC, pr.id DESC
            )
            FROM product_rows pr
          ),
          '[]'::json
        ) AS products,
        (SELECT COUNT(*)::int FROM product_rows) AS total_products,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'marketplaceId', marketplace_id,
                'marketplaceName', marketplace_name,
                'productCount', product_count
              )
              ORDER BY marketplace_name, marketplace_id
            )
            FROM marketplace_counts
          ),
          '[]'::json
        ) AS marketplace_counts
    `);

    const { products, total_products, marketplace_counts } = result.rows[0];

    return res.status(200).json({
      success: true,
      products,
      totalProducts: total_products,
      marketplaceCounts: marketplace_counts,
    });
  } catch (error) {
    console.error("Get all products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve products.",
    });
  }
};

module.exports = { getAllProducts };
