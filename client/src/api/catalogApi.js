// src/api/catalogApi.js
import axiosClient from "./axiosClient";

// 🔹 Products
export const getProducts = async (q = "") => {
  const res = await axiosClient.get(`/products?q=${q}`);
  return res.data;
};

export const createProduct = async (data) => {
  // Expected structure:
  // { sku, name, description, category_id, supplier_id, cost_price, sell_price, tax_rate, is_active, reorder_level }
  const res = await axiosClient.post("/products", data);
  return res.data;
};

export const deleteProduct = async (id) => {
  const res = await axiosClient.delete(`/products/${id}`);
  return res.data;
};

// 🔹 Suppliers
export const getSuppliers = async () => {
  const res = await axiosClient.get("/suppliers");
  return res.data;
};

export const createSupplier = async (supplier) => {
  // Combine contact info fields into one string (as backend expects)
  const contactInfo = [supplier.email, supplier.phone, supplier.address]
    .filter(Boolean)
    .join(" | ");

  const data = {
    name: supplier.name,
    contact_info: contactInfo || "N/A",
  };

  const res = await axiosClient.post("/suppliers", data);
  return res.data;
};

// 🔹 Customers
export const getCustomers = async () => {
  const res = await axiosClient.get("/customers");
  return res.data;
};

export const createCustomer = async (data) => {
  const res = await axiosClient.post("/customers", data);
  return res.data;
};

// 🔹 Categories
export const getCategories = async () => {
  const res = await axiosClient.get("/categories");
  return res.data;
};
