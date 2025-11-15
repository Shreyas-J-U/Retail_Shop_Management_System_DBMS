import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Avatar,
  Tooltip,
  Menu,
  MenuItem,
  Divider,
} from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

export default function Navbar() {
  const { logout } = useAuth();

  // 🔹 Get current user from localStorage
  const userData = JSON.parse(localStorage.getItem("user")) || {};
  const name = userData?.name || "User";
  const role = userData?.role || "staff";
  const firstLetter = name.charAt(0).toUpperCase();

  // 🔹 Dropdown menu state
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  return (
    <AppBar
      position="sticky"
      elevation={3}
      sx={{
        background: "linear-gradient(90deg, #1976d2 0%, #42a5f5 100%)",
        color: "#fff",
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        {/* 🏪 Brand Section */}
        <Typography
          variant="h6"
          sx={{
            fontWeight: "bold",
            letterSpacing: 0.5,
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          🛍️ Retail Shop Management
        </Typography>

        {/* 👤 User Section */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          {/* User Avatar */}
          <Tooltip title={`${name} (${role.toUpperCase()})`}>
            <Avatar
              onClick={handleMenuOpen}
              sx={{
                bgcolor: "#fff",
                color: "#1976d2",
                width: 36,
                height: 36,
                fontSize: "1rem",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              {firstLetter}
            </Avatar>
          </Tooltip>

          {/* Logout Button */}
          <Button
            variant="outlined"
            startIcon={<LogoutIcon />}
            onClick={logout}
            sx={{
              color: "#fff",
              borderColor: "rgba(255,255,255,0.5)",
              "&:hover": {
                borderColor: "#fff",
                backgroundColor: "rgba(255,255,255,0.1)",
              },
              textTransform: "none",
              fontWeight: 500,
            }}
          >
            Logout
          </Button>

          {/* User Dropdown Menu */}
          <Menu
            anchorEl={anchorEl}
            open={open}
            onClose={handleMenuClose}
            PaperProps={{
              elevation: 3,
              sx: { mt: 1.5, borderRadius: 2, minWidth: 180 },
            }}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
          >
            <Box px={2} py={1.5}>
              <Typography variant="subtitle1" fontWeight={600}>
                {name}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ textTransform: "capitalize" }}
              >
                {role}
              </Typography>
            </Box>
            <Divider />
            <MenuItem
              onClick={handleMenuClose}
              sx={{ display: "flex", alignItems: "center", gap: 1 }}
            >
              <AccountCircleIcon fontSize="small" />
              Profile (Coming soon)
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
