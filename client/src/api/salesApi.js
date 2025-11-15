import axiosClient from "./axiosClient";

// Create a new sale
export const createSale = async (data) => {
  const res = await axiosClient.post("/sales", data);
  return res.data;
};

// Add payment for a sale
export const addPayment = async (saleId, data) => {
  const res = await axiosClient.post(`/sales/${saleId}/payments`, data);
  return res.data;
};

// Fetch sales history
// start and end are optional ISO date strings
export const getSales = async ({ start, end } = {}) => {
  const params = {};
  if (start) params.start = start;
  if (end) params.end = end;

  const res = await axiosClient.get("/sales/history", { params });
  return res.data;
};
