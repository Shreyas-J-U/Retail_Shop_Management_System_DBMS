import { useState, useEffect } from "react";
import { getLowStock, getDailySales } from "../api/reportApi";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import {
  Box,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  Grid,
  Card,
  CardContent,
  Divider,
  CircularProgress,
  Chip,
} from "@mui/material";
import InventoryIcon from "@mui/icons-material/Inventory";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

export default function ReportsPage() {
  const [lowStock, setLowStock] = useState([]);
  const [dailySales, setDailySales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReports = async () => {
      try {
        const today = new Date().toISOString().split("T")[0];
        const token = localStorage.getItem("token");

        // Fetch low-stock, daily sales, and products concurrently
        const [low, sales, products] = await Promise.all([
          getLowStock(),
          getDailySales(today),
          fetch("http://localhost:8000/api/products", {
            headers: { Authorization: `Bearer ${token}` },
          }).then((r) => r.json()),
        ]);

        // ✅ Merge low-stock data from both backend & derived check
        const derivedLowStock = products.filter(
          (p) => p.quantity <= p.reorder_level
        );
        const combined = [...low, ...derivedLowStock];

        // ✅ Remove duplicates and ignore negative or zero stock
        const uniqueLowStock = Array.from(
          new Map(combined.map((p) => [p.id, p])).values()
        ).filter((p) => p.quantity > 0); // only show if > 0

        setLowStock(uniqueLowStock);
        setDailySales(sales);
      } catch (err) {
        console.error("Error loading reports:", err);
      } finally {
        setLoading(false);
      }
    };
    loadReports();
  }, []);

  return (
    <Box sx={{ display: "flex", bgcolor: "#f5f6fa", minHeight: "100vh" }}>
      <Sidebar />
      <Box flexGrow={1}>
        <Navbar />
        <Box p={{ xs: 2, sm: 3, md: 4 }}>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            📊 Business Reports Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={4}>
            Overview of store performance, sales summary, and stock alerts.
          </Typography>

          {loading ? (
            <Box display="flex" justifyContent="center" alignItems="center" height="50vh">
              <CircularProgress />
            </Box>
          ) : (
            <>
              {/* Overview Cards */}
              <Grid container spacing={3} mb={4}>
                <Grid item xs={12} sm={6} md={4}>
                  <Card
                    sx={{
                      borderRadius: 3,
                      background: "linear-gradient(135deg, #42a5f5, #1e88e5)",
                      color: "white",
                    }}
                  >
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Box>
                          <Typography variant="h6" fontWeight={600}>
                            Low Stock Items
                          </Typography>
                          <Typography variant="h4" mt={1} fontWeight={700}>
                            {lowStock.length}
                          </Typography>
                        </Box>
                        <WarningAmberIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={4}>
                  <Card
                    sx={{
                      borderRadius: 3,
                      background: "linear-gradient(135deg, #66bb6a, #43a047)",
                      color: "white",
                    }}
                  >
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Box>
                          <Typography variant="h6" fontWeight={600}>
                            Total Bills Today
                          </Typography>
                          <Typography variant="h4" mt={1} fontWeight={700}>
                            {dailySales[0]?.bills || 0}
                          </Typography>
                        </Box>
                        <TrendingUpIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={4}>
                  <Card
                    sx={{
                      borderRadius: 3,
                      background: "linear-gradient(135deg, #ffb74d, #f57c00)",
                      color: "white",
                    }}
                  >
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Box>
                          <Typography variant="h6" fontWeight={600}>
                            Total Revenue
                          </Typography>
                          <Typography variant="h4" mt={1} fontWeight={700}>
                            ₹{dailySales[0]?.revenue || 0}
                          </Typography>
                        </Box>
                        <InventoryIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              {/* Low Stock Section */}
              <Paper sx={{ p: 3, borderRadius: 3, mb: 4 }}>
                <Box display="flex" justifyContent="space-between" mb={2}>
                  <Typography variant="h6" fontWeight={600}>
                    ⚠️ Low Stock Products
                  </Typography>
                  <Chip label={`${lowStock.length} Items`} color="warning" size="small" />
                </Box>
                <Divider sx={{ mb: 2 }} />
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>ID</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Product Name</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Quantity</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Reorder Level</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {lowStock.length > 0 ? (
                      lowStock.map((p) => (
                        <TableRow
                          key={`${p.id}-${p.name}`}
                          sx={{ "&:hover": { backgroundColor: "rgba(25,118,210,0.05)" } }}
                        >
                          <TableCell>{p.id}</TableCell>
                          <TableCell>{p.name}</TableCell>
                          <TableCell>{p.quantity}</TableCell>
                          <TableCell>{p.reorder_level}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} align="center" sx={{ py: 3 }}>
                          🎉 All products are sufficiently stocked!
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </Paper>

              {/* Daily Sales Section */}
              <Paper sx={{ p: 3, borderRadius: 3 }}>
                <Box display="flex" justifyContent="space-between" mb={2}>
                  <Typography variant="h6" fontWeight={600}>
                    💰 Today's Sales Summary
                  </Typography>
                  <Chip
                    label={`Date: ${new Date().toLocaleDateString()}`}
                    color="primary"
                    size="small"
                  />
                </Box>
                <Divider sx={{ mb: 2 }} />
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Bills</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Revenue (₹)</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Paid (₹)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dailySales.length > 0 ? (
                      dailySales.map((r) => (
                        <TableRow key={r.day}>
                          <TableCell>{r.day}</TableCell>
                          <TableCell>{r.bills}</TableCell>
                          <TableCell>₹{r.revenue}</TableCell>
                          <TableCell>₹{r.paid}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} align="center">
                          No sales recorded for today.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </Paper>
            </>
          )}
        </Box>
      </Box>
    </Box>
  );
}
