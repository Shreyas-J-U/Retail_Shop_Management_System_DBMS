import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Fade,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Grid,
  Grow,
  Tooltip,
  IconButton,
  DialogContentText,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import GroupIcon from "@mui/icons-material/Group";
import StarIcon from "@mui/icons-material/Star";
import { blueGrey, red } from "@mui/material/colors";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openAddUser, setOpenAddUser] = useState(false);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    role: "staff",
  });
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // 🔹 Fetch all users
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get("/users_list");
      setUsers(res.data || []);
      setError("");
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setError("Unable to load users. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // 🔹 Create new user
  const handleCreateUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.role) {
      alert("Please fill all required fields.");
      return;
    }
    try {
      setCreating(true);
      await axiosClient.post("/users", newUser);
      alert("✅ Staff added successfully!");
      setOpenAddUser(false);
      setNewUser({ name: "", email: "", role: "staff" });
      await fetchUsers();
    } catch (err) {
      console.error("Failed to create user:", err);
      alert(err.response?.data?.detail || "❌ Failed to create user.");
    } finally {
      setCreating(false);
    }
  };

  // 🔹 Open delete confirmation dialog
  const handleDeleteClick = (user) => {
    setSelectedUser(user);
    setOpenConfirmDelete(true);
  };

  // 🔹 Confirm delete
  const handleConfirmDelete = async () => {
    if (!selectedUser) return;
    try {
      setDeleting(true);
      await axiosClient.delete(`/users/${selectedUser.id}`);
      setOpenConfirmDelete(false);
      setSelectedUser(null);
      await fetchUsers();
      alert("🗑️ User deleted successfully!");
    } catch (err) {
      console.error("Delete failed:", err);
      alert(err.response?.data?.detail || "❌ Failed to delete user.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        background: "linear-gradient(to bottom right, #eef2f3, #d9e4f5)",
        minHeight: "100vh",
      }}
    >
      <Sidebar />

      <Box sx={{ flexGrow: 1, position: "relative" }}>
        <Navbar />

        {/* Header Section */}
        <Box p={4} sx={{ position: "relative" }}>
          <Paper
            elevation={4}
            sx={{
              p: 3,
              borderRadius: 4,
              mb: 4,
              background:
                "linear-gradient(135deg, rgba(25,118,210,0.95), rgba(66,165,245,0.9))",
              color: "white",
              boxShadow: "0 8px 24px rgba(25,118,210,0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
            }}
          >
            <Box>
              <Typography variant="h5" fontWeight={700}>
                <GroupIcon sx={{ mr: 1, verticalAlign: "middle" }} />
                User Management
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                View, manage, add, and delete system users with designated roles.
              </Typography>
            </Box>

            <Button
              startIcon={<AddIcon />}
              variant="contained"
              sx={{
                textTransform: "none",
                fontWeight: 600,
                px: 3,
                py: 1,
                mt: { xs: 2, sm: 0 },
                background:
                  "linear-gradient(90deg, #ff8a65 0%, #ff7043 50%, #ff5722 100%)",
                "&:hover": {
                  background:
                    "linear-gradient(90deg, #ff7043 0%, #ff5722 100%)",
                  boxShadow: "0 0 12px rgba(255,87,34,0.6)",
                },
              }}
              onClick={() => setOpenAddUser(true)}
            >
              Add Staff
            </Button>
          </Paper>

          {/* Loading */}
          {loading && (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              height="50vh"
            >
              <CircularProgress size={60} thickness={4} color="primary" />
            </Box>
          )}

          {/* Error */}
          {!loading && error && (
            <Alert
              severity="error"
              sx={{
                mt: 3,
                borderRadius: 2,
                backgroundColor: "#ffebee",
              }}
            >
              {error}
            </Alert>
          )}

          {/* Empty */}
          {!loading && !error && users.length === 0 && (
            <Paper
              elevation={3}
              sx={{
                p: 5,
                textAlign: "center",
                borderRadius: 4,
                backgroundColor: "white",
              }}
            >
              <Typography variant="h6" color="text.secondary">
                No users found.
              </Typography>
            </Paper>
          )}

          {/* Users Table */}
          {!loading && !error && users.length > 0 && (
            <Grow in timeout={700}>
              <TableContainer
                component={Paper}
                elevation={4}
                sx={{
                  borderRadius: 4,
                  overflow: "hidden",
                  boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                  backgroundColor: "white",
                }}
              >
                <Table>
                  <TableHead>
                    <TableRow
                      sx={{
                        background:
                          "linear-gradient(90deg, #1565c0, #42a5f5, #64b5f6)",
                      }}
                    >
                      {["ID", "Name", "Email", "Role", "Actions"].map((header) => (
                        <TableCell
                          key={header}
                          sx={{
                            color: "white",
                            fontWeight: 700,
                            letterSpacing: 0.5,
                            fontSize: "0.95rem",
                          }}
                        >
                          {header}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {users.map((user, index) => (
                      <TableRow
                        key={user.id}
                        sx={{
                          backgroundColor: index % 2 === 0 ? "#fafafa" : "#fff",
                          "&:hover": {
                            backgroundColor: "#e3f2fd",
                            transition: "0.2s ease-in-out",
                          },
                        }}
                      >
                        <TableCell>{user.id}</TableCell>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1.5}>
                            <Box
                              sx={{
                                width: 36,
                                height: 36,
                                borderRadius: "50%",
                                background: "linear-gradient(135deg, #42a5f5, #1976d2)",
                                color: "white",
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                                fontWeight: 600,
                              }}
                            >
                              {user.name?.charAt(0).toUpperCase() || "U"}
                            </Box>
                            {user.name}
                          </Box>
                        </TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell sx={{ textTransform: "capitalize" }}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <StarIcon
                              sx={{
                                color:
                                  user.role === "owner"
                                    ? "#fbc02d"
                                    : user.role === "manager"
                                    ? "#42a5f5"
                                    : "#9e9e9e",
                              }}
                            />
                            <Typography fontWeight={600}>{user.role}</Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Tooltip title="Delete User" arrow>
                            <span>
                              <IconButton
                                color="error"
                                onClick={() => handleDeleteClick(user)}
                                disabled={user.role === "owner"}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grow>
          )}
        </Box>
      </Box>

      {/* ➕ Add User Dialog */}
      <Dialog
        open={openAddUser}
        onClose={() => setOpenAddUser(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
          },
        }}
      >
        <DialogTitle
          sx={{
            fontWeight: 700,
            background: "linear-gradient(90deg, #1976d2, #42a5f5)",
            color: "white",
          }}
        >
          Add New Staff Member
        </DialogTitle>
        <DialogContent dividers sx={{ py: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Full Name"
                fullWidth
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Email"
                type="email"
                fullWidth
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                select
                label="Role"
                fullWidth
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              >
                <MenuItem value="staff">Staff</MenuItem>
                <MenuItem value="manager">Manager</MenuItem>
              </TextField>
            </Grid>
          </Grid>
          <Typography
            variant="caption"
            color="text.secondary"
            mt={2}
            display="block"
          >
            A temporary password will be automatically sent to their email.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenAddUser(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleCreateUser}
            disabled={creating}
            sx={{
              background: "linear-gradient(90deg, #42a5f5 0%, #1976d2 100%)",
              "&:hover": {
                background: "linear-gradient(90deg, #1976d2 0%, #1565c0 100%)",
              },
            }}
          >
            {creating ? "Creating..." : "Add Staff"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ❌ Confirm Delete Dialog */}
      <Dialog
        open={openConfirmDelete}
        onClose={() => setOpenConfirmDelete(false)}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete{" "}
            <strong>{selectedUser?.name}</strong>? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenConfirmDelete(false)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleConfirmDelete}
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
