import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Grid,
  Paper,
  CircularProgress,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Divider,
  Chip,
  Fade,
  Toolbar,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import InventoryIcon from "@mui/icons-material/Inventory";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, ResponsiveContainer, Legend } from "recharts";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";

import { getProducts } from "../../api/catalogApi";
import { getLowStock, getDailySales } from "../../api/reportApi";
import { getAllAttendance } from "../../api/userApi";

export default function ManagerDashboard() {
  const theme = useTheme();
  const [stats, setStats] = useState({ products: 0, lowStock: 0, revenue: 0 });
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [salesData, setSalesData] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const today = new Date().toISOString().split("T")[0];
        const [products, low, sales, attend] = await Promise.all([
          getProducts(),
          getLowStock(),
          getDailySales(today),
          getAllAttendance(),
        ]);

        setStats({
          products: products.length,
          lowStock: low.length,
          revenue: sales[0]?.revenue || 0,
        });

        // Simulated weekly sales data
        const revenue = sales[0]?.revenue || 0;
        const paid = sales[0]?.paid || revenue * 0.85;
        const due = revenue - paid;

        const trend = Array.from({ length: 7 }).map((_, i) => ({
          day: `Day ${i + 1}`,
          revenue: Math.floor(revenue * (0.6 + Math.random() * 0.4)),
          paid: Math.floor(paid * (0.6 + Math.random() * 0.4)),
          due: Math.floor(due * (0.6 + Math.random() * 0.4)),
        }));
        setSalesData(trend);

        setAttendance(attend.slice(0, 6));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const formatCurrency = (n) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(n || 0));

  if (loading)
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <CircularProgress />
      </Box>
    );

  return (
    <Box sx={{ display: "flex", bgcolor: "#f4f6f8", minHeight: "100vh" }}>
      {/* Sidebar Integration */}
      <Sidebar />

      {/* Main Section */}
      <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
        {/* <Navbar /> */}
        <Toolbar />

        <Fade in timeout={500}>
          <Box sx={{ p: { xs: 2, sm: 4 }, flexGrow: 1 }}>
            {/* Header */}
            <Typography
              variant="h4"
              fontWeight={700}
              sx={{
                color: "#0d47a1",
                mb: 1,
              }}
            >
              Manager Dashboard
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Track daily revenue, monitor inventory, and oversee attendance — all in one glance.
            </Typography>

            {/* KPI Cards */}
            <Grid container spacing={2.5} mb={4}>
              <Grid item xs={12} sm={6} md={3}>
                <Paper
                  sx={{
                    p: 3,
                    textAlign: "center",
                    borderRadius: 4,
                    background: "linear-gradient(135deg, rgba(255,255,255,0.9), rgba(230,240,255,0.8))",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                    backdropFilter: "blur(6px)",
                    transition: "transform 0.3s ease, box-shadow 0.3s ease",
                    "&:hover": {
                      transform: "translateY(-6px)",
                      boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
                    },
                  }}
                >
                  <InventoryIcon sx={{ color: "#1976d2", fontSize: 40, mb: 1 }} />
                  <Typography variant="subtitle1" fontWeight={600}>
                    Total Products
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    {stats.products}
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Paper
                  sx={{
                    p: 3,
                    textAlign: "center",
                    borderRadius: 4,
                    background: "linear-gradient(135deg, rgba(255,255,255,0.9), rgba(240,255,240,0.9))",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                    "&:hover": {
                      transform: "translateY(-6px)",
                      boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
                    },
                  }}
                >
                  <TrendingUpIcon sx={{ color: "#2e7d32", fontSize: 40, mb: 1 }} />
                  <Typography variant="subtitle1" fontWeight={600}>
                    Revenue Today
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    {formatCurrency(stats.revenue)}
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Paper
                  sx={{
                    p: 3,
                    textAlign: "center",
                    borderRadius: 4,
                    background: "linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,240,240,0.9))",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                    "&:hover": {
                      transform: "translateY(-6px)",
                      boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
                    },
                  }}
                >
                  <AccessTimeIcon sx={{ color: "#d32f2f", fontSize: 40, mb: 1 }} />
                  <Typography variant="subtitle1" fontWeight={600}>
                    Low Stock Items
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    {stats.lowStock}
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Paper
                  sx={{
                    p: 3,
                    textAlign: "center",
                    borderRadius: 4,
                    background: "linear-gradient(135deg, rgba(255,255,255,0.9), rgba(240,248,255,0.9))",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                    "&:hover": {
                      transform: "translateY(-6px)",
                      boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
                    },
                  }}
                >
                  <PeopleAltIcon sx={{ color: "#6a1b9a", fontSize: 40, mb: 1 }} />
                  <Typography variant="subtitle1" fontWeight={600}>
                    Active Staff Today
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    {new Set(attendance.map((a) => a.staff_name)).size}
                  </Typography>
                </Paper>
              </Grid>
            </Grid>

            {/* Sales Chart */}
            <Paper
              sx={{
                mt: 1,
                p: { xs: 2, sm: 3 },
                borderRadius: 4,
                background: "linear-gradient(145deg, #ffffff, #f1f5fb)",
                boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
              }}
            >
              <Typography variant="h6" fontWeight={700} mb={2}>
                Weekly Sales Overview
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={salesData}>
                  <defs>
                    <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="10%" stopColor="#1976d2" stopOpacity={0.5} />
                      <stop offset="90%" stopColor="#1976d2" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="paid" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="10%" stopColor="#2e7d32" stopOpacity={0.5} />
                      <stop offset="90%" stopColor="#2e7d32" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="due" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="10%" stopColor="#d32f2f" stopOpacity={0.4} />
                      <stop offset="90%" stopColor="#d32f2f" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <RTooltip />
                  <Legend />
                  <Area type="monotone" dataKey="revenue" stroke="#1976d2" fill="url(#rev)" strokeWidth={2} />
                  <Area type="monotone" dataKey="paid" stroke="#2e7d32" fill="url(#paid)" strokeWidth={2} />
                  <Area type="monotone" dataKey="due" stroke="#d32f2f" fill="url(#due)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </Paper>

            {/* Attendance Table */}
            <Divider sx={{ my: 4 }}>
              <Chip
                icon={<CheckCircleIcon />}
                label="Recent Staff Attendance"
                color="primary"
                sx={{ fontWeight: 600 }}
              />
            </Divider>

            <Paper
              elevation={4}
              sx={{
                borderRadius: 3,
                p: 2,
                boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
                overflowX: "auto",
              }}
            >
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#1976d2" }}>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Date</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Staff Name</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Login Time</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: 600 }}>Logout Time</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {attendance.map((a, idx) => (
                    <TableRow
                      key={idx}
                      sx={{
                        backgroundColor: idx % 2 === 0 ? "#fafafa" : "#fff",
                        "&:hover": { backgroundColor: "#e3f2fd" },
                      }}
                    >
                      <TableCell>{a.date}</TableCell>
                      <TableCell>{a.staff_name}</TableCell>
                      <TableCell>{a.first_login}</TableCell>
                      <TableCell>{a.last_logout || "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
          </Box>
        </Fade>
      </Box>
    </Box>
  );
}
