import { useState, useEffect } from "react";
import { getProducts, getCustomers, createCustomer } from "../api/catalogApi";
import { createSale, addPayment, getSales } from "../api/salesApi";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { format } from "date-fns";

export default function SalesPage() {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [salesHistory, setSalesHistory] = useState([]);
  const [selected, setSelected] = useState({ customer_id: "", product_id: "", qty: 1, price: 0, tax: 18 });
  const [total, setTotal] = useState(0);
  const [alert, setAlert] = useState({ open: false, message: "", type: "success" });
  const [filter, setFilter] = useState({ start: "", end: "" });
  const [summary, setSummary] = useState({ subtotal: 0, tax: 0, grand_total: 0, paid: 0, due: 0 });

  // Inline customer creation
  const [newCustomer, setNewCustomer] = useState({ name: "", contact_info: "" });
  const [creatingCustomer, setCreatingCustomer] = useState(false);

  useEffect(() => {
    fetchProductsAndCustomers();
    fetchSalesHistory();
  }, []);

  const fetchProductsAndCustomers = async () => {
    const prods = await getProducts();
    const custs = await getCustomers();
    setProducts(prods);
    setCustomers(custs);
  };

  useEffect(() => {
    if (selected.product_id) {
      const product = products.find(p => p.id === Number(selected.product_id));
      if (product) setSelected(prev => ({ ...prev, price: product.price }));
    }
  }, [selected.product_id, products]);

  useEffect(() => {
    const subtotal = selected.qty * selected.price;
    const taxAmount = (subtotal * selected.tax) / 100;
    setTotal(subtotal + taxAmount);
  }, [selected.qty, selected.price, selected.tax]);

  const fetchSalesHistory = async (start = "", end = "") => {
    try {
      const data = await getSales({ start, end });
      setSalesHistory(data);

      const subtotal = data.reduce((acc, s) => acc + Number(s.subtotal), 0);
      const tax = data.reduce((acc, s) => acc + Number(s.tax_total), 0);
      const grand = data.reduce((acc, s) => acc + Number(s.grand_total), 0);
      const paid = data.reduce((acc, s) => acc + Number(s.paid_amount), 0);
      setSummary({ subtotal, tax, grand_total: grand, paid, due: grand - paid });
    } catch (err) {
      console.error(err);
    }
  };

  const handleSale = async () => {
    if (!selected.customer_id) {
      setCreatingCustomer(true);
      return;
    }
    if (!selected.product_id || selected.qty <= 0 || selected.price <= 0) {
      setAlert({ open: true, message: "Please fill all required fields!", type: "error" });
      return;
    }

    try {
      const res = await createSale({
        customer_id: Number(selected.customer_id),
        items: [
          { product_id: Number(selected.product_id), quantity: Number(selected.qty), unit_price: Number(selected.price), tax_rate: Number(selected.tax) }
        ]
      });

      await addPayment(res.id, { amount: res.grand_total, method: "cash" });

      setAlert({ open: true, message: "Sale recorded successfully!", type: "success" });
      setSelected({ customer_id: "", product_id: "", qty: 1, price: 0, tax: 18 });
      setTotal(0);
      fetchSalesHistory(filter.start, filter.end);
    } catch (err) {
      console.error(err);
      setAlert({ open: true, message: "Failed to record sale!", type: "error" });
    }
  };

  const handleAddCustomerAndSale = async () => {
    if (!newCustomer.name || !newCustomer.contact_info) {
      setAlert({ open: true, message: "Please fill customer details!", type: "error" });
      return;
    }

    try {
      const customer = await createCustomer(newCustomer);
      setCustomers(prev => [...prev, customer]);
      setSelected(prev => ({ ...prev, customer_id: customer.id }));
      setCreatingCustomer(false);
      setNewCustomer({ name: "", contact_info: "" });

      // Proceed with sale after creating customer
      handleSale();
    } catch (err) {
      console.error(err);
      setAlert({ open: true, message: "Failed to add customer!", type: "error" });
    }
  };

  const handleFilter = () => fetchSalesHistory(filter.start, filter.end);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <div className="p-6 space-y-8">

          {/* Record New Sale Card */}
          <div className="bg-white shadow-xl rounded-3xl p-8 max-w-4xl mx-auto space-y-6 border border-gray-200">
            <h2 className="text-3xl font-extrabold text-gray-800 border-b pb-2">Record New Sale</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">

              {/* Customer Select */}
              <div className="flex flex-col relative">
                <label className="font-medium text-gray-700 mb-1">Select Customer</label>
                <select
                  className="border rounded-2xl p-3 w-full focus:ring-2 focus:ring-indigo-500 focus:outline-none transition duration-200"
                  value={selected.customer_id}
                  onChange={e => setSelected({ ...selected, customer_id: e.target.value })}
                >
                  <option value="">-- Choose Customer --</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <button
                  className="absolute top-9 right-2 text-indigo-600 font-semibold hover:text-indigo-800 text-sm transition"
                  onClick={() => setCreatingCustomer(true)}
                >
                  + New
                </button>
              </div>

              {/* Product Select */}
              <div className="flex flex-col">
                <label className="font-medium text-gray-700 mb-1">Select Product</label>
                <select
                  className="border rounded-2xl p-3 w-full focus:ring-2 focus:ring-indigo-500 focus:outline-none transition duration-200"
                  value={selected.product_id}
                  onChange={e => setSelected({ ...selected, product_id: e.target.value })}
                >
                  <option value="">-- Choose Product --</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>

              {/* Quantity */}
              <div className="flex flex-col">
                <label className="font-medium text-gray-700 mb-1">Quantity</label>
                <input
                  type="number"
                  min="1"
                  className="border rounded-2xl p-3 w-full focus:ring-2 focus:ring-indigo-500 focus:outline-none transition duration-200"
                  value={selected.qty}
                  onChange={e => setSelected({ ...selected, qty: Number(e.target.value) })}
                />
              </div>

              {/* Unit Price */}
              <div className="flex flex-col">
                <label className="font-medium text-gray-700 mb-1">Unit Price</label>
                <input
                  type="number"
                  min="0"
                  className="border rounded-2xl p-3 w-full focus:ring-2 focus:ring-indigo-500 focus:outline-none transition duration-200"
                  value={selected.price}
                  onChange={e => setSelected({ ...selected, price: Number(e.target.value) })}
                />
              </div>

              {/* Tax */}
              <div className="flex flex-col">
                <label className="font-medium text-gray-700 mb-1">Tax (%)</label>
                <input
                  type="number"
                  min="0"
                  className="border rounded-2xl p-3 w-full focus:ring-2 focus:ring-indigo-500 focus:outline-none transition duration-200"
                  value={selected.tax}
                  onChange={e => setSelected({ ...selected, tax: Number(e.target.value) })}
                />
              </div>

              {/* Total */}
              <div className="flex flex-col">
                <label className="font-medium text-gray-700 mb-1">Total</label>
                <input
                  type="number"
                  readOnly
                  className="border rounded-2xl p-3 w-full bg-gray-100 font-semibold text-gray-700"
                  value={total.toFixed(2)}
                />
              </div>
            </div>

            <button
              className="bg-linear-to-r from-indigo-500 to-purple-600 text-white font-bold py-3 px-6 rounded-2xl w-full hover:from-purple-600 hover:to-indigo-500 transition duration-300 shadow-lg mt-4"
              onClick={handleSale}
            >
              Record Sale
            </button>

            {alert.open && (
              <div className={`p-3 rounded-2xl text-white font-semibold mt-3 shadow-md ${alert.type === "success" ? "bg-green-500" : "bg-red-500"}`}>
                {alert.message}
              </div>
            )}
          </div>

          {/* Inline New Customer Modal */}
          {creatingCustomer && (
            <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
              <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-xl space-y-4">
                <h3 className="text-2xl font-bold text-gray-800">Add New Customer</h3>
                <input
                  type="text"
                  placeholder="Customer Name"
                  className="border rounded-2xl p-3 w-full focus:ring-2 focus:ring-indigo-500 focus:outline-none transition duration-200"
                  value={newCustomer.name}
                  onChange={e => setNewCustomer({ ...newCustomer, name: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Contact Info"
                  className="border rounded-2xl p-3 w-full focus:ring-2 focus:ring-indigo-500 focus:outline-none transition duration-200"
                  value={newCustomer.contact_info}
                  onChange={e => setNewCustomer({ ...newCustomer, contact_info: e.target.value })}
                />
                <div className="flex justify-end space-x-3 mt-2">
                  <button
                    className="bg-gray-300 text-gray-700 py-2 px-4 rounded-2xl hover:bg-gray-400 transition"
                    onClick={() => setCreatingCustomer(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="bg-indigo-600 text-white py-2 px-4 rounded-2xl hover:bg-indigo-700 transition"
                    onClick={handleAddCustomerAndSale}
                  >
                    Add & Continue
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Filter & Summary */}
          <div className="bg-white shadow-xl rounded-3xl p-8 max-w-6xl mx-auto space-y-6 border border-gray-200">
            <h2 className="text-3xl font-extrabold text-gray-800 border-b pb-2">Sales History</h2>

            {/* Filter */}
            <div className="flex flex-col md:flex-row md:items-end md:space-x-6 space-y-4 md:space-y-0 mt-4">
              <div className="flex flex-col">
                <label className="font-medium text-gray-700 mb-1">Start Date</label>
                <input type="date" className="border rounded-2xl p-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition duration-200" value={filter.start} onChange={e => setFilter({ ...filter, start: e.target.value })} />
              </div>
              <div className="flex flex-col">
                <label className="font-medium text-gray-700 mb-1">End Date</label>
                <input type="date" className="border rounded-2xl p-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition duration-200" value={filter.end} onChange={e => setFilter({ ...filter, end: e.target.value })} />
              </div>
              <button className="bg-indigo-600 text-white font-semibold py-2 px-6 rounded-2xl hover:bg-indigo-700 transition duration-300 shadow-md" onClick={handleFilter}>
                Apply Filter
              </button>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mt-4">
              <div className="bg-linear-to-br from-blue-100 to-blue-200 p-5 rounded-2xl text-center font-bold text-blue-800 shadow-md">Subtotal<br />₹{summary.subtotal.toFixed(2)}</div>
              <div className="bg-linear-to-br from-yellow-100 to-yellow-200 p-5 rounded-2xl text-center font-bold text-yellow-800 shadow-md">Tax<br />₹{summary.tax.toFixed(2)}</div>
              <div className="bg-linear-to-br from-green-100 to-green-200 p-5 rounded-2xl text-center font-bold text-green-800 shadow-md">Grand Total<br />₹{summary.grand_total.toFixed(2)}</div>
              <div className="bg-linear-to-br from-teal-100 to-teal-200 p-5 rounded-2xl text-center font-bold text-teal-800 shadow-md">Paid<br />₹{summary.paid.toFixed(2)}</div>
              <div className="bg-linear-to-br from-red-100 to-red-200 p-5 rounded-2xl text-center font-bold text-red-800 shadow-md">Due<br />₹{summary.due.toFixed(2)}</div>
            </div>

            {/* Sales Table */}
            <div className="overflow-x-auto rounded-2xl mt-4">
              <table className="min-w-full divide-y divide-gray-200 shadow-sm rounded-2xl">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-5 py-3 text-left text-sm font-semibold text-gray-600">#</th>
                    <th className="px-5 py-3 text-left text-sm font-semibold text-gray-600">Customer</th>
                    <th className="px-5 py-3 text-left text-sm font-semibold text-gray-600">Product</th>
                    <th className="px-5 py-3 text-left text-sm font-semibold text-gray-600">Qty</th>
                    <th className="px-5 py-3 text-left text-sm font-semibold text-gray-600">Price</th>
                    <th className="px-5 py-3 text-left text-sm font-semibold text-gray-600">Tax</th>
                    <th className="px-5 py-3 text-left text-sm font-semibold text-gray-600">Total</th>
                    <th className="px-5 py-3 text-left text-sm font-semibold text-gray-600">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {salesHistory.length === 0 ? (
                    <tr><td colSpan="8" className="text-center py-6 text-gray-400">No sales recorded</td></tr>
                  ) : (
                    salesHistory.map((sale, idx) =>
                      sale.items.map((item, i) => (
                        <tr key={`${sale.id}-${i}`} className="hover:bg-gray-50 transition">
                          <td className="px-5 py-3">{idx + 1}</td>
                          <td className="px-5 py-3">{sale.customer_name}</td>
                          <td className="px-5 py-3">{item.product_name}</td>
                          <td className="px-5 py-3">{item.quantity}</td>
                          <td className="px-5 py-3">₹{item.unit_price}</td>
                          <td className="px-5 py-3">{item.tax_rate}%</td>
                          <td className="px-5 py-3">₹{(item.unit_price * item.quantity * (1 + item.tax_rate/100)).toFixed(2)}</td>
                          <td className="px-5 py-3">{format(new Date(sale.sale_date), "dd-MM-yyyy")}</td>
                        </tr>
                      ))
                    )
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
