const productDetailsSelect = `
  p.*,
  COALESCE(
    (
      SELECT json_agg(
        json_build_object(
          'id', pi.id,
          'image_url', pi.image_url,
          'is_primary', pi.is_primary,
          'display_order', pi.display_order
        )
        ORDER BY pi.display_order ASC, pi.id ASC
      )
      FROM product_images pi
      WHERE pi.product_id = p.id
    ),
    '[]'::json
  ) AS images,
  COALESCE(
    (
      SELECT ROUND(AVG(pr.rating)::numeric, 1)
      FROM product_reviews pr
      WHERE pr.product_id = p.id
    ),
    0
  ) AS average_rating,
  (
    SELECT COUNT(*)::int
    FROM product_reviews pr
    WHERE pr.product_id = p.id
  ) AS review_count
`;

module.exports = { productDetailsSelect };
