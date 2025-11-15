// ✅ src/pages/Inventory.jsx
import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import {
  getProducts,
  deleteProduct,
  createProduct,
  getCategories,
  getSuppliers,
} from "../api/catalogApi";
import { createPurchase, receivePurchase } from "../api/purchaseApi";
import axiosClient from "../api/axiosClient";

import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Tooltip,
  IconButton,
  Divider,
  MenuItem,
  Grid,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import InventoryIcon from "@mui/icons-material/Inventory";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [adjustQty, setAdjustQty] = useState("");
  const [adjustType, setAdjustType] = useState("add");
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({
    sku: "",
    name: "",
    description: "",
    category_id: "",
    supplier_id: "",
    cost_price: "",
    sell_price: "",
    tax_rate: 0,
    reorder_level: 5,
  });

  // 🔹 Load Data
  const loadData = async () => {
    try {
      setLoading(true);
      const [prods, cats, sups] = await Promise.all([
        getProducts(),
        getCategories(),
        getSuppliers(),
      ]);
      setProducts(prods);
      setCategories(cats);
      setSuppliers(sups);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Failed to load inventory data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // 🔹 Open Adjust Stock Dialog
  const handleOpenAdjust = (prod, type) => {
    setSelected(prod);
    setAdjustType(type);
    setAdjustQty("");
    setAdjustOpen(true);
  };

  // 🔹 Adjust Stock (Restock / Reduce)
  const handleAdjustStock = async () => {
    try {
      if (!selected) return;
      const qty = Number(adjustQty);
      if (isNaN(qty) || qty <= 0)
        return alert("Please enter a valid quantity.");

      if (adjustType === "add") {
        const purchase = await createPurchase({
          supplier_id: selected.supplier_id || 1,
          items: [
            {
              product_id: selected.id,
              qty,
              unit_cost: selected.cost_price || 0,
            },
          ],
        });
        await receivePurchase(purchase.id);
      } else {
        await axiosClient.post("/inventory/reduce", {
          product_id: selected.id,
          qty,
        });
      }

      setAdjustOpen(false);
      await loadData();
      alert("✅ Stock updated successfully!");
    } catch (err) {
      console.error("Stock adjustment error:", err);
      alert("❌ Failed to update stock. Check console for details.");
    }
  };

  // 🔹 Delete Product
  const handleDeleteProduct = async (id, name) => {
    try {
      await deleteProduct(id);
      alert(`🗑️ Product "${name}" deleted successfully.`);
      await loadData();
      setConfirmDelete(null);
    } catch (err) {
      console.error(err);
      alert("❌ Failed to delete product.");
    }
  };

  // 🔹 Create Product
  const handleCreateProduct = async () => {
    try {
      if (
        !newProduct.name ||
        !newProduct.sku ||
        !newProduct.category_id ||
        !newProduct.supplier_id
      )
        return alert("Please fill in all required fields.");

      const payload = {
        ...newProduct,
        cost_price: Number(newProduct.cost_price),
        sell_price: Number(newProduct.sell_price),
        tax_rate: Number(newProduct.tax_rate),
        reorder_level: Number(newProduct.reorder_level),
        is_active: true,
      };

      await createProduct(payload);
      alert("✅ Product added successfully!");
      setAddProductOpen(false);
      setNewProduct({
        sku: "",
        name: "",
        description: "",
        category_id: "",
        supplier_id: "",
        cost_price: "",
        sell_price: "",
        tax_rate: 0,
        reorder_level: 5,
      });
      await loadData();
    } catch (err) {
      console.error(err);
      alert("❌ Failed to create product.");
    }
  };

  return (
    <Box sx={{ display: "flex", bgcolor: "#f5f6fa", minHeight: "100vh" }}>
      <Sidebar />
      <Box flexGrow={1}>
        <Navbar />
        <Box p={{ xs: 2, sm: 3, md: 4 }}>
          <Box
            display="flex"
            alignItems={{ xs: "flex-start", sm: "center" }}
            justifyContent="space-between"
            flexDirection={{ xs: "column", sm: "row" }}
            gap={1.5}
            mb={3}
          >
            <Box>
              <Typography variant="h5" fontWeight={700} gutterBottom>
                <InventoryIcon
                  color="primary"
                  sx={{ fontSize: 36, mr: 1, verticalAlign: "middle" }}
                />
                Inventory Management
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Manage stock levels, add products, restock, or remove items.
              </Typography>
            </Box>

            <Button
              startIcon={<AddCircleOutlineIcon />}
              variant="contained"
              color="primary"
              onClick={() => setAddProductOpen(true)}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              Add Product
            </Button>
          </Box>

          <Divider sx={{ mb: 3 }} />

          {loading ? (
            <Box textAlign="center" mt={6}>
              <CircularProgress />
              <Typography variant="body2" color="text.secondary" mt={1}>
                Loading inventory...
              </Typography>
            </Box>
          ) : error ? (
            <Alert severity="error">{error}</Alert>
          ) : (
            <TableContainer
              component={Paper}
              sx={{
                borderRadius: 3,
                boxShadow: "0px 2px 10px rgba(0,0,0,0.05)",
                overflowX: "auto",
              }}
            >
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#1976d2" }}>
                    <TableCell sx={{ color: "#fff", fontWeight: 600 }}>ID</TableCell>
                    <TableCell sx={{ color: "#fff", fontWeight: 600 }}>SKU</TableCell>
                    <TableCell sx={{ color: "#fff", fontWeight: 600 }}>Product Name</TableCell>
                    <TableCell sx={{ color: "#fff", fontWeight: 600 }}>Quantity</TableCell>
                    <TableCell sx={{ color: "#fff", fontWeight: 600 }}>Reorder Level</TableCell>
                    <TableCell sx={{ color: "#fff", fontWeight: 600 }} align="center">
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {products.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6}>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          align="center"
                          py={3}
                        >
                          No products available.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    products.map((p) => (
                      <TableRow
                        key={p.id}
                        sx={{
                          backgroundColor:
                            p.quantity <= p.reorder_level
                              ? "rgba(255, 244, 229, 0.7)"
                              : "white",
                          "&:hover": { backgroundColor: "rgba(0,0,0,0.03)" },
                        }}
                      >
                        <TableCell>{p.id}</TableCell>
                        <TableCell>{p.sku}</TableCell>
                        <TableCell>{p.name}</TableCell>
                        <TableCell>
                          {p.quantity <= p.reorder_level ? (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                color: "#f57c00",
                                fontWeight: 600,
                              }}
                            >
                              <WarningAmberIcon sx={{ mr: 0.5 }} fontSize="small" />
                              {p.quantity}
                            </Box>
                          ) : (
                            <Typography fontWeight={600}>{p.quantity}</Typography>
                          )}
                        </TableCell>
                        <TableCell>{p.reorder_level}</TableCell>
                        <TableCell align="center">
                          <Tooltip title="Restock" arrow>
                            <IconButton
                              color="primary"
                              size="small"
                              onClick={() => handleOpenAdjust(p, "add")}
                            >
                              <AddIcon />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Reduce Stock" arrow>
                            <IconButton
                              color="warning"
                              size="small"
                              onClick={() => handleOpenAdjust(p, "reduce")}
                            >
                              <RemoveIcon />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Delete Product" arrow>
                            <IconButton
                              color="error"
                              size="small"
                              onClick={() => setConfirmDelete(p)}
                            >
                              <DeleteForeverIcon />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      </Box>

      {/* 🔹 Stock Adjustment Dialog */}
      <Dialog open={adjustOpen} onClose={() => setAdjustOpen(false)}>
        <DialogTitle>
          {adjustType === "add" ? "Restock Product" : "Reduce Stock"}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" mb={1}>
            Product: <strong>{selected?.name}</strong>
          </Typography>
          <TextField
            label="Quantity"
            type="number"
            fullWidth
            autoFocus
            margin="dense"
            value={adjustQty}
            onChange={(e) => setAdjustQty(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAdjustOpen(false)}>Cancel</Button>
          <Button onClick={handleAdjustStock} variant="contained">
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      {/* 🔹 Add Product Dialog */}
      <Dialog
        open={addProductOpen}
        onClose={() => setAddProductOpen(false)}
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
          <Button onClick={() => setAddProductOpen(false)}>Cancel</Button>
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

      {/* 🔹 Confirm Delete Dialog */}
      <Dialog open={!!confirmDelete} onClose={() => setConfirmDelete(null)}>
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete{" "}
            <strong>{confirmDelete?.name}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDelete(null)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() =>
              handleDeleteProduct(confirmDelete.id, confirmDelete.name)
            }
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
