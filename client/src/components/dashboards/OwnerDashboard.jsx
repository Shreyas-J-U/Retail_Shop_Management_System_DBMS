import { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  Typography,
  Grid,
  Paper,
  CircularProgress,
  Alert,
  Modal,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  IconButton,
  Tooltip,
  Skeleton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Toolbar,
  useMediaQuery,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";

import PeopleIcon from "@mui/icons-material/People";
import InventoryIcon from "@mui/icons-material/Inventory";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import CloseIcon from "@mui/icons-material/Close";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import DashboardIcon from "@mui/icons-material/Dashboard";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import ReceiptIcon from "@mui/icons-material/Receipt";
import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";
import BarChartIcon from "@mui/icons-material/BarChart";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RTooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { getLowStock, getDailySales } from "../../api/reportApi";
import { getUsers } from "../../api/userApi";
import { getProducts } from "../../api/catalogApi";

export default function OwnerDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const downSm = useMediaQuery(theme.breakpoints.down("sm"));

  const [role, setRole] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    lowStock: 0,
    revenueToday: 0,
    paidToday: 0,
    dueToday: 0,
  });
  const [salesData, setSalesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingCards, setLoadingCards] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalData, setModalData] = useState({ users: [], lowStock: [] });

  const todayISO = useMemo(() => new Date().toISOString().split("T")[0], []);

  // Detect user role
  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    if (storedRole) {
      const normalized = storedRole.trim().toLowerCase();
      if (normalized.includes("owner")) setRole("owner");
      else if (normalized.includes("manager")) setRole("manager");
      else setRole("staff");
    } else setRole("staff");
  }, []);

  // Fetch dashboard data
  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);
        setLoadingCards(true);

        const [users, products, lowStockArr, dailySales] = await Promise.all([
          getUsers(),
          getProducts(),
          getLowStock(),
          getDailySales(todayISO),
        ]);

        // ✅ Combine backend + derived low stock, excluding zero quantity
        const derivedLowStock = products.filter(
          (p) => p.quantity <= p.reorder_level && p.quantity > 0
        );

        const mergedLowStock = Array.from(
          new Map([...lowStockArr, ...derivedLowStock].map((p) => [p.id, p])).values()
        ).filter((p) => p.quantity > 0); // ✅ show only >0 stock

        const revenue = Number(dailySales?.[0]?.revenue || 0);
        const paid = Number(dailySales?.[0]?.paid || 0);
        const due = Math.max(0, revenue - paid);

        setStats({
          totalUsers: users?.length || 0,
          totalProducts: products?.length || 0,
          lowStock: mergedLowStock?.length || 0,
          revenueToday: revenue,
          paidToday: paid,
          dueToday: due,
        });

        // Weekly sales trend simulation
        const trend = Array.from({ length: 7 }).map((_, i) => ({
          day: `Day ${i + 1}`,
          revenue: Math.floor(revenue * (0.6 + Math.random() * 0.4)),
          paid: Math.floor(paid * (0.6 + Math.random() * 0.4)),
          due: Math.floor(due * (0.6 + Math.random() * 0.4)),
        }));
        setSalesData(trend);

        setModalData({ users, lowStock: mergedLowStock });
      } catch (err) {
        console.error("Dashboard load failed:", err);
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
        setTimeout(() => setLoadingCards(false), 200);
      }
    };
    fetchAll();
  }, [todayISO]);

  const handleCardClick = (type) => {
    if (type === "Products") {
      navigate("/inventory");
      return;
    }
    setModalTitle(type);
    setModalOpen(true);
  };

  const handleCloseModal = () => setModalOpen(false);

  const formatCurrency = (n) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(n || 0));

  const formatCompact = (n) =>
    new Intl.NumberFormat("en-IN", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(Number(n || 0));

  // Sidebar menu items
  const allMenuItems = [
    { text: "Dashboard", icon: <DashboardIcon />, path: "/dashboard" },
    { text: "Users", icon: <PeopleIcon />, path: "/users" },
    { text: "Attendance", icon: <AssignmentTurnedInIcon />, path: "/attendance" },
    { text: "Inventory", icon: <InventoryIcon />, path: "/inventory" },
    { text: "Purchases", icon: <ShoppingCartIcon />, path: "/purchases" },
    { text: "Sales", icon: <ReceiptIcon />, path: "/sales" },
    { text: "Reports", icon: <BarChartIcon />, path: "/reports" },
  ];

  let visibleItems = allMenuItems;
  if (role === "staff") {
    visibleItems = allMenuItems.filter((item) =>
      ["Dashboard", "Attendance", "Inventory", "Sales"].includes(item.text)
    );
  }

  const KPIcard = ({ title, value, icon, subText, onClick, tooltip, gradient }) => (
    <Paper
      onClick={onClick}
      sx={{
        p: 3,
        textAlign: "center",
        borderRadius: 4,
        cursor: onClick ? "pointer" : "default",
        background:
          gradient ||
          "linear-gradient(135deg, rgba(255,255,255,0.85), rgba(245,250,255,0.7))",
        boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
        backdropFilter: "blur(12px)",
        transition: "all 0.3s ease",
        "&:hover": {
          transform: onClick ? "translateY(-8px)" : "none",
          boxShadow: onClick ? "0 16px 40px rgba(0,0,0,0.18)" : undefined,
        },
      }}
    >
      <Box display="flex" justifyContent="center" alignItems="center" gap={1.5} mb={1}>
        {icon}
        {tooltip && (
          <Tooltip title={tooltip} arrow>
            <IconButton size="small">
              <InfoOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Box>
      {loadingCards ? (
        <>
          <Skeleton variant="text" width="60%" sx={{ mx: "auto" }} />
          <Skeleton variant="text" width="50%" sx={{ mx: "auto" }} />
        </>
      ) : (
        <>
          <Typography variant="subtitle1" fontWeight={600} gutterBottom>
            {title}
          </Typography>
          <Typography variant={downSm ? "h5" : "h4"} fontWeight={700} color="primary">
            {value}
          </Typography>
          {subText && (
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              {subText}
            </Typography>
          )}
        </>
      )}
    </Paper>
  );

  if (role === null) return <CircularProgress />;

  return (
    <Box sx={{ display: "flex", bgcolor: "#eef2f7", minHeight: "100vh" }}>
      {/* Sidebar */}
      <Drawer
        variant="permanent"
        sx={{
          width: 260,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: 260,
            boxSizing: "border-box",
            background: "linear-gradient(180deg, #0d47a1, #1976d2)",
            color: "white",
            borderRight: "0",
          },
        }}
      >
        <Toolbar />
        <List>
          {visibleItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <ListItem
                key={item.text}
                onClick={() => navigate(item.path)}
                sx={{
                  cursor: "pointer",
                  backgroundColor: isActive ? "#1565c0" : "transparent",
                  "&:hover": { backgroundColor: "#1976d2" },
                  borderLeft: isActive ? "4px solid #fff" : "4px solid transparent",
                  borderRadius: 1,
                  my: 0.5,
                }}
              >
                <ListItemIcon sx={{ color: "white", minWidth: 40 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{ fontWeight: isActive ? 600 : 400 }}
                />
              </ListItem>
            );
          })}
        </List>
      </Drawer>

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Toolbar />
        {loading && !error ? (
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            minHeight="60vh"
          >
            <CircularProgress />
            <Typography variant="body1" color="text.secondary" mt={2}>
              Loading dashboard…
            </Typography>
          </Box>
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : (
          <>
            <Box mb={3}>
              <Typography variant="h4" fontWeight={700} sx={{ color: "#0d47a1" }}>
                Owner Dashboard
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Manage operations, sales, and insights — all in one place.
              </Typography>
            </Box>

            {/* KPI Cards */}
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6} md={3}>
                <KPIcard
                  title="Users"
                  value={formatCompact(stats.totalUsers)}
                  icon={<PeopleIcon sx={{ fontSize: 42, color: "#1565c0" }} />}
                  onClick={() => handleCardClick("Users")}
                  gradient="linear-gradient(135deg, #bbdefb, #90caf9)"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <KPIcard
                  title="Products"
                  value={formatCompact(stats.totalProducts)}
                  icon={<InventoryIcon sx={{ fontSize: 42, color: "#2e7d32" }} />}
                  onClick={() => handleCardClick("Products")}
                  gradient="linear-gradient(135deg, #c8e6c9, #a5d6a7)"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <KPIcard
                  title="Low Stock"
                  value={formatCompact(stats.lowStock)}
                  icon={<WarningAmberIcon sx={{ fontSize: 42, color: "#d32f2f" }} />}
                  onClick={() => handleCardClick("Low Stock")}
                  gradient="linear-gradient(135deg, #ffcdd2, #ef9a9a)"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <KPIcard
                  title="Revenue Today"
                  value={formatCurrency(stats.revenueToday)}
                  icon={<TrendingUpIcon sx={{ fontSize: 42, color: "#ffb300" }} />}
                  subText={`Paid: ${formatCurrency(stats.paidToday)} | Due: ${formatCurrency(
                    stats.dueToday
                  )}`}
                  gradient="linear-gradient(135deg, #fff9c4, #fff59d)"
                />
              </Grid>
            </Grid>

            {/* Sales Chart */}
            <Paper
              sx={{
                mt: 4,
                p: { xs: 2, sm: 3 },
                borderRadius: 4,
                background: "linear-gradient(145deg, #ffffff, #f0f4f9)",
                boxShadow: "0 12px 25px rgba(0,0,0,0.08)",
              }}
            >
              <Typography variant="h6" fontWeight={700} mb={2}>
                Weekly Sales Trend
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={salesData}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="10%" stopColor="#1976d2" stopOpacity={0.6} />
                      <stop offset="90%" stopColor="#1976d2" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorPaid" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="10%" stopColor="#2e7d32" stopOpacity={0.5} />
                      <stop offset="90%" stopColor="#2e7d32" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorDue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="10%" stopColor="#d32f2f" stopOpacity={0.5} />
                      <stop offset="90%" stopColor="#d32f2f" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <RTooltip />
                  <Legend />
                  <Area type="monotone" dataKey="revenue" stroke="#1976d2" fill="url(#colorRev)" strokeWidth={2} />
                  <Area type="monotone" dataKey="paid" stroke="#2e7d32" fill="url(#colorPaid)" strokeWidth={2} />
                  <Area type="monotone" dataKey="due" stroke="#d32f2f" fill="url(#colorDue)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </Paper>

            {/* Modal */}
            <Modal open={modalOpen} onClose={handleCloseModal}>
              <Box
                sx={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  width: { xs: "95%", sm: "85%", md: "70%" },
                  bgcolor: "background.paper",
                  borderRadius: 3,
                  boxShadow: 24,
                  overflow: "hidden",
                }}
              >
                <Box
                  sx={{
                    background: "linear-gradient(90deg, #1565c0, #42a5f5)",
                    color: "white",
                    px: 3,
                    py: 2,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography variant="h6" fontWeight={600}>
                    {modalTitle}
                  </Typography>
                  <IconButton onClick={handleCloseModal} sx={{ color: "white" }}>
                    <CloseIcon />
                  </IconButton>
                </Box>
                <Box sx={{ p: 2, maxHeight: "70vh", overflow: "auto" }}>
                  <TableContainer>
                    <Table size={downSm ? "small" : "medium"}>
                      <TableHead>
                        <TableRow>
                          {modalTitle === "Users" ? (
                            <>
                              <TableCell>Name</TableCell>
                              <TableCell>Email</TableCell>
                              <TableCell>Role</TableCell>
                            </>
                          ) : (
                            <>
                              <TableCell>Product</TableCell>
                              <TableCell align="right">Stock</TableCell>
                              <TableCell align="right">Threshold</TableCell>
                            </>
                          )}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {(modalTitle === "Users"
                          ? modalData.users
                          : modalData.lowStock
                        )?.map((item, i) => (
                          <TableRow key={i} hover>
                            {modalTitle === "Users" ? (
                              <>
                                <TableCell>{item.name}</TableCell>
                                <TableCell>{item.email}</TableCell>
                                <TableCell sx={{ textTransform: "capitalize" }}>
                                  {item.role}
                                </TableCell>
                              </>
                            ) : (
                              <>
                                <TableCell>{item.name}</TableCell>
                                <TableCell align="right">{item.quantity}</TableCell>
                                <TableCell align="right">{item.reorder_level}</TableCell>
                              </>
                            )}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              </Box>
            </Modal>
          </>
        )}
      </Box>
    </Box>
  );
}
