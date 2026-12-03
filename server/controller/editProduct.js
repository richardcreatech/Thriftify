const pool = require("../model/db");
const { productDetailsSelect } = require("../model/productDetailsSelect");
const { cloudinary } = require("../utils/cloudinary");
const { uploadImageToCloudinary } = require("../utils/uploadImage");

const createHttpError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

const findOwnedMarket = async (queryable, userId, marketId) => {
  const sellerResult = await queryable.query(
    "SELECT id FROM sellers WHERE user_id = $1",
    [userId],
  );
  const seller = sellerResult.rows[0];

  if (!seller) {
    throw createHttpError(403, "Seller not found.");
  }

  const marketResult = await queryable.query(
    `SELECT id
     FROM markets
     WHERE id = $1 AND owner_id = $2`,
    [marketId, seller.id],
  );
  const market = marketResult.rows[0];

  if (market) {
    return market;
  }

  const existsResult = await queryable.query(
    "SELECT id FROM markets WHERE id = $1",
    [marketId],
  );

  if (!existsResult.rows.length) {
    throw createHttpError(404, "Marketplace not found.");
  }

  throw createHttpError(403, "You are not allowed to edit this marketplace.");
};

const parseImageIds = (value) => {
  let parsedValue = value;

  if (typeof value === "string") {
    try {
      parsedValue = JSON.parse(value);
    } catch {
      throw createHttpError(400, "The selected product images are invalid.");
    }
  }

  if (
    !Array.isArray(parsedValue) ||
    parsedValue.some(
      (imageId) =>
        (typeof imageId !== "number" && typeof imageId !== "string") ||
        String(imageId).trim() === "",
    )
  ) {
    throw createHttpError(400, "The selected product images are invalid.");
  }

  const imageIds = parsedValue.map(String);

  if (new Set(imageIds).size !== imageIds.length) {
    throw createHttpError(400, "The selected product images are invalid.");
  }

  return imageIds;
};

const getCloudinaryPublicId = (imageUrl) => {
  try {
    const parsedUrl = new URL(imageUrl);
    if (parsedUrl.hostname !== "res.cloudinary.com") {
      return null;
    }

    const pathSegments = parsedUrl.pathname.split("/").filter(Boolean);
    const uploadIndex = pathSegments.indexOf("upload");

    if (
      uploadIndex < 1 ||
      pathSegments[uploadIndex - 1] !== "image"
    ) {
      return null;
    }

    const assetSegments = pathSegments.slice(uploadIndex + 1);
    const versionIndex = assetSegments.findIndex((segment) =>
      /^v\d+$/.test(segment),
    );

    if (versionIndex === -1) {
      return null;
    }

    const publicIdSegments = assetSegments.slice(versionIndex + 1);
    if (!publicIdSegments.length) {
      return null;
    }

    const lastSegment = publicIdSegments.pop().replace(/\.[^/.]+$/, "");
    const publicId = [...publicIdSegments, lastSegment].join("/");

    return publicId.startsWith("thriftify/") ? publicId : null;
  } catch {
    return null;
  }
};

const isCloudinaryUrl = (imageUrl) => {
  try {
    return new URL(imageUrl).hostname === "res.cloudinary.com";
  } catch {
    return false;
  }
};

const cleanupUploadedImages = async (images) => {
  for (const image of images) {
    if (!image.key) {
      continue;
    }

    try {
      await cloudinary.uploader.destroy(image.key, { resource_type: "image" });
    } catch (error) {
      console.error("Failed to clean up an unused product image:", error);
    }
  }
};

const cleanupRemovedImages = async (images) => {
  let failedCleanup = false;

  for (const image of images) {
    const publicId = getCloudinaryPublicId(image.image_url);

    if (!publicId) {
      if (isCloudinaryUrl(image.image_url)) {
        failedCleanup = true;
        console.error(
          "Unable to determine the Cloudinary public ID for a removed product image.",
        );
      }
      continue;
    }

    try {
      const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: "image",
      });

      if (!["ok", "not found"].includes(result?.result)) {
        failedCleanup = true;
        console.error(
          "Cloudinary did not confirm deletion of a removed product image.",
          { publicId, result: result?.result },
        );
      }
    } catch (error) {
      failedCleanup = true;
      console.error("Failed to delete a removed product image:", error);
    }
  }

  return failedCleanup;
};

const validateKeptImages = (imageIds, existingImages, newImageCount) => {
  const existingImageIds = new Set(existingImages.map((image) => String(image.id)));

  if (imageIds.some((imageId) => !existingImageIds.has(imageId))) {
    throw createHttpError(
      409,
      "The product images changed. Refresh the product and try again.",
    );
  }

  if (imageIds.length + newImageCount === 0) {
    throw createHttpError(
      400,
      "A product must have at least one image. Keep an image or upload a new one.",
    );
  }
};

const edit_product = async (req, res) => {
  let transactionClient;
  let transactionStarted = false;
  let updateCommitted = false;
  const uploadedImages = [];

  try {
    const { marketId, productId } = req.params;
    const { name, description, category, condition, price, quantity } =
      req.body;
    const imageFiles = Array.isArray(req.files) ? req.files : [];
    const keepImageIdsProvided = req.body.keepImageIds !== undefined;
    const hasImageChanges = keepImageIdsProvided || imageFiles.length > 0;
    let requestedKeepImageIds;

    if (keepImageIdsProvided) {
      requestedKeepImageIds = parseImageIds(req.body.keepImageIds);
    }

    const updates = [];
    const values = [];

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        throw createHttpError(400, "Product name cannot be empty.");
      }

      values.push(name.trim());
      updates.push(`name = $${values.length}`);
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        throw createHttpError(400, "Description must be a string.");
      }

      values.push(description.trim() || null);
      updates.push(`description = $${values.length}`);
    }

    if (category !== undefined) {
      if (typeof category !== "string" || !category.trim()) {
        throw createHttpError(400, "Please select a valid category.");
      }

      values.push(category.trim());
      updates.push(`category = $${values.length}`);
    }

    if (condition !== undefined) {
      if (typeof condition !== "string" || !condition.trim()) {
        throw createHttpError(400, "Please select a valid condition.");
      }

      values.push(condition.trim());
      updates.push(`condition = $${values.length}`);
    }

    if (price !== undefined) {
      const productPrice = Number(price);

      if (
        price === "" ||
        !Number.isFinite(productPrice) ||
        productPrice < 0
      ) {
        throw createHttpError(
          400,
          "Price must be a valid non-negative number.",
        );
      }

      values.push(productPrice);
      updates.push(`price = $${values.length}`);
    }

    if (quantity !== undefined) {
      const productQuantity = Number(quantity);

      if (
        quantity === "" ||
        !Number.isSafeInteger(productQuantity) ||
        productQuantity < 0
      ) {
        throw createHttpError(
          400,
          "Quantity must be a valid non-negative whole number.",
        );
      }

      values.push(productQuantity);
      updates.push(`quantity = $${values.length}`);
    }

    if (!updates.length && !hasImageChanges) {
      throw createHttpError(400, "Provide at least one field to update.");
    }

    if (
      imageFiles.some(
        (file) => !file.mimetype || !file.mimetype.startsWith("image/"),
      )
    ) {
      throw createHttpError(400, "Only image files can be uploaded.");
    }

    const market = await findOwnedMarket(pool, req.user.id, marketId);
    const productResult = await pool.query(
      "SELECT id FROM products WHERE id = $1 AND market_id = $2",
      [productId, market.id],
    );

    if (!productResult.rows.length) {
      throw createHttpError(404, "Product not found in this marketplace.");
    }

    const initialImagesResult = hasImageChanges
      ? await pool.query(
          `SELECT id, image_url, is_primary, display_order
           FROM product_images
           WHERE product_id = $1
           ORDER BY display_order ASC, id ASC`,
          [productId],
        )
      : { rows: [] };
    const initialImages = initialImagesResult.rows;

    if (hasImageChanges) {
      requestedKeepImageIds ??= initialImages.map((image) => String(image.id));
      validateKeptImages(
        requestedKeepImageIds,
        initialImages,
        imageFiles.length,
      );
    }

    for (const file of imageFiles) {
      try {
        const uploadedImage = await uploadImageToCloudinary(file);
        if (!uploadedImage?.url || !uploadedImage?.key) {
          throw new Error("Cloudinary did not return an image URL and key.");
        }
        uploadedImages.push(uploadedImage);
      } catch {
        throw createHttpError(
          502,
          "Image upload failed. Existing product images were not changed.",
        );
      }
    }

    transactionClient = await pool.connect();
    await transactionClient.query("BEGIN");
    transactionStarted = true;

    const transactionMarket = await findOwnedMarket(
      transactionClient,
      req.user.id,
      marketId,
    );
    const lockedProductResult = await transactionClient.query(
      `SELECT id
       FROM products
       WHERE id = $1 AND market_id = $2
       FOR UPDATE`,
      [productId, transactionMarket.id],
    );

    if (!lockedProductResult.rows.length) {
      throw createHttpError(404, "Product not found in this marketplace.");
    }

    let currentImages = [];
    let removedImages = [];

    if (hasImageChanges) {
      const currentImagesResult = await transactionClient.query(
        `SELECT id, image_url, is_primary, display_order
         FROM product_images
         WHERE product_id = $1
         ORDER BY display_order ASC, id ASC
         FOR UPDATE`,
        [productId],
      );
      currentImages = currentImagesResult.rows;

      const initialIds = new Set(
        initialImages.map((image) => String(image.id)),
      );
      if (
        currentImages.length !== initialIds.size ||
        currentImages.some((image) => !initialIds.has(String(image.id)))
      ) {
        throw createHttpError(
          409,
          "The product images changed. Refresh the product and try again.",
        );
      }

      validateKeptImages(
        requestedKeepImageIds,
        currentImages,
        uploadedImages.length,
      );
    }

    if (updates.length || hasImageChanges) {
      values.push(productId);
      const productIdPosition = values.length;
      values.push(transactionMarket.id);
      const marketIdPosition = values.length;
      const updateFields = updates.length
        ? `${updates.join(", ")}, updated_at = NOW()`
        : "updated_at = NOW()";

      await transactionClient.query(
        `UPDATE products
         SET ${updateFields}
         WHERE id = $${productIdPosition}
           AND market_id = $${marketIdPosition}`,
        values,
      );
    }

    if (hasImageChanges) {
      const retainedImageIds = new Set(requestedKeepImageIds);
      const retainedImages = requestedKeepImageIds.map((imageId) =>
        currentImages.find((image) => String(image.id) === imageId),
      );

      const removedImagesResult = await transactionClient.query(
        `DELETE FROM product_images
         WHERE product_id = $1
           AND NOT (id::text = ANY($2::text[]))
         RETURNING id, image_url`,
        [productId, requestedKeepImageIds],
      );
      removedImages = removedImagesResult.rows;

      for (let index = 0; index < retainedImages.length; index += 1) {
        const image = retainedImages[index];
        await transactionClient.query(
          `UPDATE product_images
           SET display_order = $1, is_primary = $2
           WHERE product_id = $3 AND id::text = $4`,
          [index, index === 0, productId, String(image.id)],
        );
      }

      for (let index = 0; index < uploadedImages.length; index += 1) {
        const uploadedImage = uploadedImages[index];
        const displayOrder = retainedImageIds.size + index;

        await transactionClient.query(
          `INSERT INTO product_images (
             product_id, image_url, is_primary, display_order
           )
           VALUES ($1, $2, $3, $4)`,
          [productId, uploadedImage.url, displayOrder === 0, displayOrder],
        );
      }
    }

    const updatedProductResult = await transactionClient.query(
      `SELECT ${productDetailsSelect}
       FROM products p
       WHERE p.id = $1 AND p.market_id = $2`,
      [productId, transactionMarket.id],
    );
    const updatedProduct = updatedProductResult.rows[0];

    if (!updatedProduct) {
      throw createHttpError(404, "Product not found in this marketplace.");
    }

    await transactionClient.query("COMMIT");
    transactionStarted = false;
    updateCommitted = true;
    transactionClient.release();
    transactionClient = null;

    const cleanupFailed = await cleanupRemovedImages(removedImages);

    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product: updatedProduct,
      ...(cleanupFailed && {
        warning:
          "Product updated, but one or more removed images could not be deleted from storage.",
      }),
    });
  } catch (error) {
    if (transactionStarted && transactionClient) {
      try {
        await transactionClient.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Edit product rollback failed:", rollbackError);
      }
    }

    if (!updateCommitted) {
      await cleanupUploadedImages(uploadedImages);
    }
    console.error("Edit product error:", error);

    const status = Number.isInteger(error.status) ? error.status : 500;
    return res.status(status).json({
      success: false,
      message:
        status === 500
          ? "Something went wrong."
          : error.message || "Failed to update product.",
    });
  } finally {
    transactionClient?.release();
  }
};

module.exports = { edit_product };
