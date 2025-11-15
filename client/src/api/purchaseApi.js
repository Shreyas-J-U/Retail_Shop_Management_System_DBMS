// ✅ src/api/purchaseApi.js
import axiosClient from "./axiosClient";

/**
 * Create a new purchase order
 * Accessible by: owner, manager, staff
 * Automatically records supplier and purchase items
 */
export const createPurchase = async (data) => {
  try {
    const res = await axiosClient.post("/purchases", data);
    return res.data;
  } catch (err) {
    console.error("❌ createPurchase error:", err.response?.data || err.message);
    throw new Error(
      err.response?.data?.detail || "Failed to create purchase order."
    );
  }
};

/**
 * Receive a purchase order (adds stock to inventory)
 * Accessible by: owner, manager, staff
 */
export const receivePurchase = async (id) => {
  try {
    const res = await axiosClient.post(`/purchases/${id}/receive`);
    return res.data;
  } catch (err) {
    console.error("❌ receivePurchase error:", err.response?.data || err.message);
    throw new Error(
      err.response?.data?.detail || "Failed to receive purchase and update stock."
    );
  }
};
