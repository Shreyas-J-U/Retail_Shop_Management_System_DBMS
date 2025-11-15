import { useEffect, useState } from "react";
import { getMyAttendance } from "../../api/userApi";
import Sidebar from "../../components/Sidebar";
import {
  Box,
  Typography,
  Paper,
  CircularProgress,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Alert,
  TextField,
  MenuItem,
  Fade,
  Button,
  Stack,
} from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import TodayIcon from "@mui/icons-material/Today";
import LogoutIcon from "@mui/icons-material/Logout";
import LoginIcon from "@mui/icons-material/Login";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import axiosClient from "../../api/axiosClient";

export default function StaffDashboard() {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [processing, setProcessing] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false); // 🔹 Default false

  // 🔹 Fetch attendance
  const fetchAttendance = async () => {
    try {
      const data = await getMyAttendance();
      setAttendance(data);

      // Detect today's status
      const today = new Date().toISOString().split("T")[0];
      const todayRecord = data.find((a) => a.date === today);
      setIsLoggedIn(todayRecord && !todayRecord.last_logout ? true : false);
    } catch (err) {
      console.error("Failed to fetch attendance:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  // 🔹 Handle Login
  const handleLogin = async () => {
    try {
      setProcessing(true);
      const res = await axiosClient.post("/staff-login");
      console.log("Login response:", res.data);
      alert("✅ Logged in successfully! Timer started.");
      setIsLoggedIn(true); // ✅ Update state instantly
      await fetchAttendance();
    } catch (err) {
      console.error("Login failed:", err);
      alert("❌ Login failed. Check console for details.");
    } finally {
      setProcessing(false);
    }
  };

  // 🔹 Handle Logout
  const handleLogout = async () => {
    try {
      setProcessing(true);
      const res = await axiosClient.post("/logout");
      console.log("Logout response:", res.data);
      alert("✅ Logged out successfully!");
      setIsLoggedIn(false); // ✅ Update state instantly
      await fetchAttendance();
    } catch (err) {
      console.error("Logout failed:", err);
      alert("❌ Logout failed.");
    } finally {
      setProcessing(false);
    }
  };

  // 🔹 Toggle Login/Logout
  const handleToggle = async () => {
    if (isLoggedIn) {
      await handleLogout();
    } else {
      await handleLogin();
    }
  };

  if (loading)
    return (
      <Box textAlign="center" mt={10}>
        <CircularProgress />
      </Box>
    );

  // 🔹 Attendance analytics
  const filtered = attendance.filter(
    (a) => new Date(a.date).getMonth() + 1 === Number(month)
  );

  const totalDays = filtered.length;
  const totalHours =
    filtered.reduce((sum, a) => sum + (a.total_seconds || 0), 0) / 3600;
  const avgHours = totalDays > 0 ? (totalHours / totalDays).toFixed(1) : 0;
  const lateDays = filtered.filter(
    (a) => new Date(a.first_login).getHours() > 9
  ).length;

  const today = new Date().toISOString().split("T")[0];
  const todayData = attendance.find((a) => a.date === today);

  const chartData = filtered
    .slice(0, 14)
    .reverse()
    .map((a) => ({
      date: a.date,
      hours: (a.total_seconds / 3600).toFixed(1),
    }));

  return (
    <Box sx={{ display: "flex", bgcolor: "#f5f6fa", minHeight: "100vh" }}>
      <Sidebar />
      <Box flexGrow={1}>
        <Box p={4}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            mb={2}
            gap={2}
          >
            <Box>
              <Typography variant="h5" fontWeight={700} gutterBottom>
                Staff Dashboard
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Overview of your attendance and working hours.
              </Typography>
            </Box>

            {/* 🔹 Toggle Login/Logout */}
            <Button
              variant="contained"
              color={isLoggedIn ? "error" : "success"}
              startIcon={isLoggedIn ? <LogoutIcon /> : <LoginIcon />}
              onClick={handleToggle}
              disabled={processing}
            >
              {processing
                ? isLoggedIn
                  ? "Logging out..."
                  : "Logging in..."
                : isLoggedIn
                ? "Logout"
                : "Login"}
            </Button>
          </Stack>

          {/* 🔹 Month Selector */}
          <TextField
            select
            label="Filter by Month"
            size="small"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            sx={{ mb: 3, width: 200 }}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <MenuItem key={i + 1} value={i + 1}>
                {new Date(0, i).toLocaleString("default", { month: "long" })}
              </MenuItem>
            ))}
          </TextField>

          {/* 🔹 Stats Cards */}
          <Box display="flex" flexWrap="wrap" gap={2} mb={3}>
            <Paper sx={{ p: 3, flex: 1, textAlign: "center", bgcolor: "#e8f5e9" }}>
              <AccessTimeIcon color="success" fontSize="large" />
              <Typography variant="subtitle1">Days Worked</Typography>
              <Typography variant="h4" fontWeight={600}>
                {totalDays}
              </Typography>
            </Paper>
            <Paper sx={{ p: 3, flex: 1, textAlign: "center", bgcolor: "#fff3e0" }}>
              <EmojiEventsIcon color="warning" fontSize="large" />
              <Typography variant="subtitle1">Total Hours</Typography>
              <Typography variant="h4" fontWeight={600}>
                {totalHours.toFixed(1)}h
              </Typography>
            </Paper>
            <Paper sx={{ p: 3, flex: 1, textAlign: "center", bgcolor: "#e3f2fd" }}>
              <TodayIcon color="primary" fontSize="large" />
              <Typography variant="subtitle1">Average / Day</Typography>
              <Typography variant="h4" fontWeight={600}>
                {avgHours}h
              </Typography>
            </Paper>
            <Paper sx={{ p: 3, flex: 1, textAlign: "center", bgcolor: "#ffebee" }}>
              <Typography variant="subtitle1" color="error">
                Late Arrivals
              </Typography>
              <Typography variant="h4" fontWeight={600} color="error">
                {lateDays}
              </Typography>
            </Paper>
          </Box>

          {/* 🔹 Today’s Status */}
          <Fade in timeout={500}>
            <Paper
              sx={{
                p: 3,
                mt: 1,
                backgroundColor: "#e3f2fd",
                borderRadius: 3,
                boxShadow: 2,
              }}
            >
              <Typography variant="h6" mb={1}>
                Today’s Attendance
              </Typography>
              {todayData ? (
                <>
                  <Typography>
                    <strong>Login:</strong> {todayData.first_login}
                  </Typography>
                  <Typography>
                    <strong>Logout:</strong>{" "}
                    {todayData.last_logout || "Still Active"}
                  </Typography>
                  <Typography>
                    <strong>Total:</strong>{" "}
                    {(todayData.total_seconds / 3600).toFixed(1)} hrs
                  </Typography>
                </>
              ) : (
                <Typography color="error">No record for today.</Typography>
              )}
            </Paper>
          </Fade>

          {/* 🔹 Attendance Trend */}
          <Paper sx={{ mt: 4, p: 3 }}>
            <Typography variant="h6" mb={2}>
              Attendance Trend (Last 2 Weeks)
            </Typography>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="hours" stroke="#1976d2" strokeWidth={2} dot />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <Typography color="text.secondary" align="center">
                No data available for this month.
              </Typography>
            )}
          </Paper>

          {/* 🔹 Recent Attendance */}
          <Paper sx={{ mt: 4, p: 3 }}>
            <Typography variant="h6" mb={2}>
              Recent Attendance Records
            </Typography>
            {filtered.length === 0 ? (
              <Typography color="text.secondary">
                No attendance records found for this month.
              </Typography>
            ) : (
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#1976d2" }}>
                    <TableCell sx={{ color: "#fff" }}>Date</TableCell>
                    <TableCell sx={{ color: "#fff" }}>Login</TableCell>
                    <TableCell sx={{ color: "#fff" }}>Logout</TableCell>
                    <TableCell sx={{ color: "#fff" }}>Total (hrs)</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filtered.slice(0, 10).map((a) => (
                    <TableRow key={a.id}>
                      <TableCell>{a.date}</TableCell>
                      <TableCell>{a.first_login}</TableCell>
                      <TableCell>{a.last_logout}</TableCell>
                      <TableCell>
                        {(a.total_seconds / 3600).toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Paper>

          {avgHours < 6 && (
            <Alert severity="warning" sx={{ mt: 3 }}>
              Your average working hours are below 6 per day. Try improving consistency!
            </Alert>
          )}
        </Box>
      </Box>
    </Box>
  );
}
