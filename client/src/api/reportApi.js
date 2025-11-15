import axiosClient from "./axiosClient";

export const getLowStock = async () => {
  const res = await axiosClient.get("/reports/low-stock");
  return res.data;
};

export const getDailySales = async (day) => {
  const res = await axiosClient.get(`/reports/sales/daily?day=${day}`);
  return res.data;
};
