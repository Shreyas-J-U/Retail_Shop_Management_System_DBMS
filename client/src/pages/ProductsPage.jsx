import { useEffect, useState } from "react";
import { getProducts, createProduct, getCategories, getSuppliers } from "../api/catalogApi";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import {
  Box, Typography, Button, TextField, Dialog, DialogTitle, DialogContent,
  DialogActions, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, CircularProgress, Alert
} from "@mui/material";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    sku: "", name: "", category_id: "", supplier_id: "",
    cost_price: 0, sell_price: 0, tax_rate: 0, reorder_level: 5,
  });
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const loadData = async () => {
    try {
      const [p, c, s] = await Promise.all([getProducts(), getCategories(), getSuppliers()]);
      setProducts(p);
      setCategories(c);
      setSuppliers(s);
    } catch (err) {
      setError("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleCreate = async () => {
    try {
      await createProduct(form);
      setOpen(false);
      loadData();
    } catch (err) {
      alert("Error creating product");
    }
  };

  return (
    <Box sx={{ display: "flex", bgcolor: "#f5f6fa", minHeight: "100vh" }}>
      <Sidebar />
      <Box flexGrow={1}>
        <Navbar />
        <Box p={3}>
          <Typography variant="h5" fontWeight={600}>Products</Typography>
          <Button variant="contained" sx={{ my: 2 }} onClick={() => setOpen(true)}>
            + Add Product
          </Button>

          {loading ? (
            <CircularProgress />
          ) : error ? (
            <Alert severity="error">{error}</Alert>
          ) : (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow sx={{ background: "#1976d2" }}>
                    {["ID", "SKU", "Name", "Price", "Qty", "Reorder"].map((h) => (
                      <TableCell sx={{ color: "#fff" }} key={h}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {products.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>{p.id}</TableCell>
                      <TableCell>{p.sku}</TableCell>
                      <TableCell>{p.name}</TableCell>
                      <TableCell>₹{p.sell_price}</TableCell>
                      <TableCell>{p.quantity}</TableCell>
                      <TableCell>{p.reorder_level}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      </Box>

      {/* Create Product Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>Add New Product</DialogTitle>
        <DialogContent>
          {["sku", "name", "cost_price", "sell_price", "tax_rate", "reorder_level"].map((f) => (
            <TextField
              key={f}
              label={f.replace("_", " ").toUpperCase()}
              fullWidth
              margin="dense"
              value={form[f]}
              onChange={(e) => setForm({ ...form, [f]: e.target.value })}
            />
          ))}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleCreate} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
