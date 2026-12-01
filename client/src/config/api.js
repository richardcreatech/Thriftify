export const API_BASE_URL = "https://thriftify-3izp.vercel.app";

export const fetchAllMarketplaceProducts = async (token) => {
  const response = await fetch(`${API_BASE_URL}/market/all_products`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch products.");
  }

  return data;
};