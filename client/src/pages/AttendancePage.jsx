import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import AttendanceTable from "../components/AttendanceTable";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Fade,
  Paper,
  Grid,
  Chip,
  Divider,
} from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import GroupsIcon from "@mui/icons-material/Groups";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

export default function AttendancePage() {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAttendance = async () => {
      if (!user) return;
      try {
        setLoading(true);
        let endpoint = "/attendance/me";
        if (user?.role === "manager" || user?.role === "owner") {
          endpoint = "/attendance/all";
        }

        const res = await axiosClient.get(endpoint);
        setAttendance(res.data || []);
      } catch (err) {
        console.error("❌ Failed to fetch attendance:", err);
        setError("Failed to load attendance data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchAttendance();
  }, [user]);

  // ✅ Compute analytics summary safely
  const totalDays = attendance.length;

  // Cleanly sum only valid time entries (ignore null/NaN)
  const totalSeconds = attendance.reduce((sum, record) => {
    const val = Number(record.total_seconds);
    return sum + (isNaN(val) ? 0 : val);
  }, 0);

  // Convert to hours and fix decimals
  const totalHours = totalSeconds / 3600;
  const avgHours = totalDays > 0 ? totalHours / totalDays : 0;

  // Count active distinct staff (for managers/owners)
  const activeStaff =
    user?.role === "manager" || user?.role === "owner"
      ? new Set(attendance.map((r) => r.staff_name || r.user_id)).size
      : null;

  return (
    <Box sx={{ display: "flex", bgcolor: "#f4f6f8", minHeight: "100vh" }}>
      <Sidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
        }}
      >
        <Navbar />

        <Box p={{ xs: 2, sm: 4 }} flexGrow={1}>
          <Typography
            variant="h5"
            fontWeight={700}
            gutterBottom
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              color: "#0d47a1",
            }}
          >
            <AccessTimeIcon color="primary" />
            {user?.role === "manager" || user?.role === "owner"
              ? "Staff Attendance Overview"
              : "My Attendance"}
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            Track attendance records with total working hours and daily logs.
          </Typography>

          {/* ⏳ Loading */}
          {loading && (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              height="60vh"
            >
              <CircularProgress color="primary" size={50} thickness={4} />
            </Box>
          )}

          {/* ❌ Error */}
          {!loading && error && (
            <Alert severity="error" sx={{ mt: 3 }}>
              {error}
            </Alert>
          )}

          {/* 📦 Empty */}
          {!loading && !error && attendance.length === 0 && (
            <Paper
              elevation={3}
              sx={{
                p: 6,
                textAlign: "center",
                borderRadius: 3,
                backgroundColor: "#fff",
                boxShadow: "0px 4px 15px rgba(0,0,0,0.08)",
              }}
            >
              <CalendarMonthIcon
                sx={{ fontSize: 48, color: "#90a4ae", mb: 1 }}
              />
              <Typography variant="h6" color="text.secondary">
                No attendance records found.
              </Typography>
            </Paper>
          )}

          {/* ✅ Data */}
          {!loading && !error && attendance.length > 0 && (
            <Fade in timeout={600}>
              <Box>
                {/* Summary Stats */}
                <Grid container spacing={3} mb={4}>
                  <Grid item xs={12} sm={6} md={3}>
                    <Paper
                      sx={{
                        p: 3,
                        borderRadius: 3,
                        background:
                          "linear-gradient(135deg, #1976d2, #42a5f5)",
                        color: "white",
                        textAlign: "center",
                        boxShadow: "0px 4px 15px rgba(0,0,0,0.15)",
                      }}
                    >
                      <Typography variant="h6">Total Days</Typography>
                      <Typography variant="h4" fontWeight={700}>
                        {totalDays}
                      </Typography>
                    </Paper>
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <Paper
                      sx={{
                        p: 3,
                        borderRadius: 3,
                        background:
                          "linear-gradient(135deg, #43a047, #66bb6a)",
                        color: "white",
                        textAlign: "center",
                        boxShadow: "0px 4px 15px rgba(0,0,0,0.15)",
                      }}
                    >
                      <Typography variant="h6">Total Hours</Typography>
                      <Typography variant="h4" fontWeight={700}>
                        {totalHours.toFixed(1)}h
                      </Typography>
                    </Paper>
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <Paper
                      sx={{
                        p: 3,
                        borderRadius: 3,
                        background:
                          "linear-gradient(135deg, #f57c00, #ffb74d)",
                        color: "white",
                        textAlign: "center",
                        boxShadow: "0px 4px 15px rgba(0,0,0,0.15)",
                      }}
                    >
                      <Typography variant="h6">Avg Hours/Day</Typography>
                      <Typography variant="h4" fontWeight={700}>
                        {avgHours.toFixed(1)}h
                      </Typography>
                    </Paper>
                  </Grid>

                  {(user?.role === "manager" || user?.role === "owner") && (
                    <Grid item xs={12} sm={6} md={3}>
                      <Paper
                        sx={{
                          p: 3,
                          borderRadius: 3,
                          background:
                            "linear-gradient(135deg, #6a1b9a, #ab47bc)",
                          color: "white",
                          textAlign: "center",
                          boxShadow: "0px 4px 15px rgba(0,0,0,0.15)",
                        }}
                      >
                        <Typography variant="h6">Active Staff</Typography>
                        <Typography variant="h4" fontWeight={700}>
                          {activeStaff}
                        </Typography>
                      </Paper>
                    </Grid>
                  )}
                </Grid>

                <Divider sx={{ mb: 3 }}>
                  <Chip
                    icon={<CheckCircleIcon />}
                    label="Recent Attendance Records"
                    color="primary"
                    sx={{ fontWeight: 600 }}
                  />
                </Divider>

                <Paper
                  elevation={4}
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
                  }}
                >
                  <AttendanceTable data={attendance} />
                </Paper>
              </Box>
            </Fade>
          )}
        </Box>
      </Box>
    </Box>
  );
}
