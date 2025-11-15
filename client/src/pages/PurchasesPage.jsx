import { useEffect, useState } from "react";
import { createPurchase, receivePurchase } from "../api/purchaseApi";
import {
  getProducts,
  getSuppliers,
  createSupplier,
  createProduct,
  getCategories,
} from "../api/catalogApi";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import {
  Box,
  Typography,
  Button,
  TextField,
  MenuItem,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Alert,
  Divider,
  CircularProgress,
} from "@mui/material";
import AddBusinessIcon from "@mui/icons-material/AddBusiness";
import InventoryIcon from "@mui/icons-material/Inventory";
import ShoppingCartCheckoutIcon from "@mui/icons-material/ShoppingCartCheckout";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";

export default function PurchasesPage() {
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState({
    supplier_id: "",
    product_id: "",
    qty: 1,
    unit_cost: 0,
  });
  const [newSupplier, setNewSupplier] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });
  const [newProduct, setNewProduct] = useState({
    sku: "",
    name: "",
    description: "",
    category_id: "",
    supplier_id: "",
    cost_price: "",
    sell_price: "",
    tax_rate: "",
    reorder_level: 5,
  });
  const [openSupplierModal, setOpenSupplierModal] = useState(false);
  const [openProductModal, setOpenProductModal] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // 🔹 Load all initial data
  useEffect(() => {
    const load = async () => {
      try {
        const [prods, sups, cats] = await Promise.all([
          getProducts(),
          getSuppliers(),
          getCategories(),
        ]);
        setProducts(prods);
        setSuppliers(sups);
        setCategories(cats);
      } catch (err) {
        console.error(err);
        setError("Failed to load products, suppliers, or categories.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // 🔹 Handle Purchase
  const handlePurchase = async () => {
    try {
      if (!selected.supplier_id || !selected.product_id)
        return alert("Please select supplier and product.");

      const data = {
        supplier_id: selected.supplier_id,
        items: [
          {
            product_id: selected.product_id,
            qty: Number(selected.qty),
            unit_cost: Number(selected.unit_cost),
          },
        ],
      };

      const res = await createPurchase(data);
      await receivePurchase(res.id);
      alert("✅ Purchase completed and stock updated!");
      setSelected({ supplier_id: "", product_id: "", qty: 1, unit_cost: 0 });
    } catch (err) {
      console.error(err);
      alert("❌ Failed to complete purchase.");
    }
  };

  // 🔹 Create new Supplier
  const handleCreateSupplier = async () => {
    try {
      if (!newSupplier.name) return alert("Enter supplier name.");
      const res = await createSupplier(newSupplier);
      setSuppliers((prev) => [...prev, res]);
      setOpenSupplierModal(false);
      setNewSupplier({ name: "", email: "", phone: "", address: "" });
      alert("✅ Supplier created successfully!");
    } catch (err) {
      console.error(err);
      alert("❌ Failed to create supplier.");
    }
  };

  // 🔹 Create new Product
  const handleCreateProduct = async () => {
    try {
      const required = [
        newProduct.sku,
        newProduct.name,
        newProduct.category_id,
        newProduct.supplier_id,
      ];
      if (required.some((f) => !f)) {
        alert("Please fill all required fields.");
        return;
      }

      const res = await createProduct({
        ...newProduct,
        cost_price: Number(newProduct.cost_price || 0),
        sell_price: Number(newProduct.sell_price || 0),
        tax_rate: Number(newProduct.tax_rate || 0),
        reorder_level: Number(newProduct.reorder_level || 5),
      });

      setProducts((prev) => [...prev, res]);
      setOpenProductModal(false);
      setNewProduct({
        sku: "",
        name: "",
        description: "",
        category_id: "",
        supplier_id: "",
        cost_price: "",
        sell_price: "",
        tax_rate: "",
        reorder_level: 5,
      });
      alert("✅ Product created successfully!");
    } catch (err) {
      console.error(err);
      alert("❌ Failed to create product.");
    }
  };

  if (loading)
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
        bgcolor="#f5f6fa"
      >
        <CircularProgress />
      </Box>
    );

  return (
    <Box sx={{ display: "flex", bgcolor: "#f5f6fa", minHeight: "100vh" }}>
      <Sidebar />
      <Box flexGrow={1}>
        <Navbar />
        <Box p={{ xs: 2, sm: 3, md: 4 }}>
          {/* Header */}
          <Typography variant="h5" fontWeight={700} gutterBottom>
            🧾 Purchase Management
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={4}>
            Record supplier purchases, add products and suppliers, and update
            inventory automatically.
          </Typography>

          {error && <Alert severity="error">{error}</Alert>}

          {/* Dashboard Stats */}
          <Grid container spacing={3} mb={4}>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Suppliers"
                value={suppliers.length}
                icon={<AddBusinessIcon />}
                gradient="linear-gradient(135deg, #42a5f5, #1e88e5)"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Products"
                value={products.length}
                icon={<InventoryIcon />}
                gradient="linear-gradient(135deg, #66bb6a, #43a047)"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Quick Purchase"
                value="Active"
                icon={<ShoppingCartCheckoutIcon />}
                gradient="linear-gradient(135deg, #ffb74d, #f57c00)"
              />
            </Grid>
          </Grid>

          {/* Purchase Form */}
          <Paper
            sx={{
              p: 4,
              maxWidth: 600,
              mx: "auto",
              borderRadius: 4,
              boxShadow: "0 6px 16px rgba(0,0,0,0.08)",
            }}
          >
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mb={2}
            >
              <Typography variant="h6" fontWeight={600}>
                Create Purchase
              </Typography>
              <Box display="flex" gap={1}>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<AddBusinessIcon />}
                  sx={{
                    background: "linear-gradient(90deg, #1976d2, #42a5f5)",
                  }}
                  onClick={() => setOpenSupplierModal(true)}
                >
                  Add Supplier
                </Button>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<AddCircleOutlineIcon />}
                  sx={{
                    background: "linear-gradient(90deg, #43a047, #66bb6a)",
                  }}
                  onClick={() => setOpenProductModal(true)}
                >
                  Add Product
                </Button>
              </Box>
            </Box>
            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Supplier"
                  value={selected.supplier_id}
                  onChange={(e) =>
                    setSelected({ ...selected, supplier_id: e.target.value })
                  }
                >
                  {suppliers.map((s) => (
                    <MenuItem key={s.id} value={s.id}>
                      {s.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Product"
                  value={selected.product_id}
                  onChange={(e) =>
                    setSelected({ ...selected, product_id: e.target.value })
                  }
                >
                  {products.map((p) => (
                    <MenuItem key={p.id} value={p.id}>
                      {p.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Quantity"
                  type="number"
                  value={selected.qty}
                  onChange={(e) =>
                    setSelected({ ...selected, qty: e.target.value })
                  }
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Unit Cost"
                  type="number"
                  value={selected.unit_cost}
                  onChange={(e) =>
                    setSelected({ ...selected, unit_cost: e.target.value })
                  }
                />
              </Grid>

              <Grid item xs={12}>
                <Button
                  fullWidth
                  variant="contained"
                  sx={{
                    mt: 3,
                    py: 1.3,
                    fontWeight: 600,
                    textTransform: "none",
                    background: "linear-gradient(90deg, #43a047, #66bb6a)",
                  }}
                  onClick={handlePurchase}
                >
                  Complete Purchase
                </Button>
              </Grid>
            </Grid>
          </Paper>
        </Box>
      </Box>

      {/* Supplier Modal */}
      <Dialog
        open={openSupplierModal}
        onClose={() => setOpenSupplierModal(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle fontWeight={600}>Add New Supplier</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Supplier Name"
                value={newSupplier.name}
                onChange={(e) =>
                  setNewSupplier({ ...newSupplier, name: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Email"
                value={newSupplier.email}
                onChange={(e) =>
                  setNewSupplier({ ...newSupplier, email: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Phone"
                value={newSupplier.phone}
                onChange={(e) =>
                  setNewSupplier({ ...newSupplier, phone: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Address"
                multiline
                rows={2}
                value={newSupplier.address}
                onChange={(e) =>
                  setNewSupplier({ ...newSupplier, address: e.target.value })
                }
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenSupplierModal(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleCreateSupplier}
            sx={{
              background: "linear-gradient(90deg, #1976d2, #42a5f5)",
            }}
          >
            Save Supplier
          </Button>
        </DialogActions>
      </Dialog>

      {/* Product Modal */}
      <Dialog
        open={openProductModal}
        onClose={() => setOpenProductModal(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle fontWeight={600}>Add New Product</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="SKU"
                value={newProduct.sku}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, sku: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Product Name"
                value={newProduct.name}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, name: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                multiline
                rows={2}
                value={newProduct.description}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, description: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                select
                fullWidth
                label="Category"
                value={newProduct.category_id}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, category_id: e.target.value })
                }
              >
                {categories.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField
                select
                fullWidth
                label="Supplier"
                value={newProduct.supplier_id}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, supplier_id: e.target.value })
                }
              >
                {suppliers.map((s) => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={4}>
              <TextField
                fullWidth
                label="Cost Price"
                type="number"
                value={newProduct.cost_price}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, cost_price: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                fullWidth
                label="Sell Price"
                type="number"
                value={newProduct.sell_price}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, sell_price: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                fullWidth
                label="Tax Rate (%)"
                type="number"
                value={newProduct.tax_rate}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, tax_rate: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Reorder Level"
                type="number"
                value={newProduct.reorder_level}
                onChange={(e) =>
                  setNewProduct({
                    ...newProduct,
                    reorder_level: e.target.value,
                  })
                }
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenProductModal(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleCreateProduct}
            sx={{
              background: "linear-gradient(90deg, #43a047, #66bb6a)",
            }}
          >
            Save Product
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

// Small stat card component
function StatCard({ title, value, icon, gradient }) {
  return (
    <Paper
      sx={{
        p: 3,
        borderRadius: 3,
        color: "white",
        background: gradient,
        boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
      }}
    >
      <Box display="flex" alignItems="center" gap={2}>
        <Box sx={{ fontSize: 38 }}>{icon}</Box>
        <Box>
          <Typography variant="h6">{title}</Typography>
          <Typography variant="h4" fontWeight={700}>
            {value}
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
}
