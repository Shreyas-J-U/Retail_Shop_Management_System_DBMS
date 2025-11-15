import {
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Box,
  CircularProgress,
} from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import InventoryIcon from "@mui/icons-material/Inventory";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import ReceiptIcon from "@mui/icons-material/Receipt";
import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";
import BarChartIcon from "@mui/icons-material/BarChart";
import { useEffect, useState } from "react";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [role, setRole] = useState(null);

  useEffect(() => {
    // ✅ Get user role from localStorage and normalize
    const storedRole = localStorage.getItem("role");
    if (storedRole) {
      const normalizedRole = storedRole.trim().toLowerCase();
      if (normalizedRole.includes("owner")) setRole("owner");
      else if (normalizedRole.includes("manager")) setRole("manager");
      else if (normalizedRole.includes("staff")) setRole("staff");
      else setRole("staff");
    } else {
      setRole("staff");
    }
  }, []);

  // ⏳ Loader while fetching role
  if (role === null) {
    return (
      <Drawer
        variant="permanent"
        sx={{
          width: 240,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: 240,
            boxSizing: "border-box",
            backgroundColor: "#0d47a1",
            color: "white",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          },
        }}
      >
        <CircularProgress color="inherit" />
      </Drawer>
    );
  }

  // 🔹 Define all menu items
  const allMenuItems = [
    { text: "Dashboard", icon: <DashboardIcon />, path: "/dashboard" },
    { text: "Users", icon: <PeopleIcon />, path: "/users" },
    { text: "Attendance", icon: <AssignmentTurnedInIcon />, path: "/attendance" },
    { text: "Inventory", icon: <InventoryIcon />, path: "/inventory" },
    { text: "Purchases", icon: <ShoppingCartIcon />, path: "/purchases" },
    { text: "Sales", icon: <ReceiptIcon />, path: "/sales" },
    { text: "Reports", icon: <BarChartIcon />, path: "/reports" },
  ];

  // 🔹 Role-based filtering
  let visibleItems = allMenuItems;
  if (role === "staff") {
    visibleItems = allMenuItems.filter((item) =>
      ["Dashboard", "Attendance", "Inventory", "Sales"].includes(item.text)
    );
  } else if (role === "manager" || role === "owner") {
    visibleItems = allMenuItems; // ✅ Full access for manager/owner
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: 240,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: 240,
          boxSizing: "border-box",
          backgroundColor: "#0d47a1",
          color: "white",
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
                "&:hover": {
                  backgroundColor: "#1976d2",
                  transition: "0.2s ease",
                },
                borderLeft: isActive ? "4px solid #fff" : "4px solid transparent",
              }}
            >
              <ListItemIcon sx={{ color: "white", minWidth: 40 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.text}
                primaryTypographyProps={{
                  fontWeight: isActive ? 600 : 400,
                }}
              />
            </ListItem>
          );
        })}
      </List>

      {/* Footer */}
      <Box
        sx={{
          mt: "auto",
          textAlign: "center",
          p: 2,
          fontSize: "0.8rem",
          opacity: 0.7,
        }}
      >
        Retail Shop © {new Date().getFullYear()}
      </Box>
    </Drawer>
  );
}
