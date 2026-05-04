import React, { useState, useEffect, useCallback } from "react";
import {
  Box, Container, Typography, CircularProgress, Alert,
  ToggleButton, ToggleButtonGroup, Pagination, TextField,
  Divider
} from "@mui/material";
import NotificationCard from "../components/NotificationCard";
import { fetchNotifications } from "../api/notifications";
import { Log } from "../middleware/logger";

const TYPES = ["All", "Event", "Result", "Placement"];
const PAGE_SIZE = 10;

function getViewedSet() {
  try {
    return new Set(JSON.parse(localStorage.getItem("viewedIds") || "[]"));
  } catch { return new Set(); }
}
function saveViewed(set) {
  localStorage.setItem("viewedIds", JSON.stringify([...set]));
}

export default function AllNotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState(null);
  const [typeFilter, setTypeFilter]       = useState("All");
  const [page, setPage]                   = useState(1);
  const [viewed, setViewed]               = useState(getViewedSet);
  const [total, setTotal]                 = useState(0);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await Log("frontend", "info", "page",
        `Loading all notifications - page:${page}, filter:${typeFilter}`);

      const params = {
        limit: PAGE_SIZE,
        page,
        ...(typeFilter !== "All" && { notification_type: typeFilter }),
      };

      const data = await fetchNotifications(params);
      setNotifications(data);

      const newViewed = new Set(viewed);
      data.forEach((n) => newViewed.add(n.ID));
      setViewed(newViewed);
      saveViewed(newViewed);

      await Log("frontend", "info", "page",
        `Rendered ${data.length} notifications on page ${page}`);
    } catch (err) {
      setError(err.message);
      await Log("frontend", "error", "page",
        `Failed to load notifications: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [page, typeFilter]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleTypeChange = async (_, newType) => {
    if (!newType) return;
    setTypeFilter(newType);
    setPage(1);
    await Log("frontend", "info", "component",
      `Filter changed to: ${newType}`);
  };

  const isNew = (id) => !getViewedSet().has(id);

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={700} mb={1}>
        All Notifications
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={2}>
        Blue border = new / unread notification
      </Typography>

      {/* Filter */}
      <ToggleButtonGroup
        value={typeFilter}
        exclusive
        onChange={handleTypeChange}
        size="small"
        sx={{ mb: 2, flexWrap: "wrap" }}
      >
        {TYPES.map((t) => (
          <ToggleButton key={t} value={t}>{t}</ToggleButton>
        ))}
      </ToggleButtonGroup>

      <Divider sx={{ mb: 2 }} />

      {/* Content */}
      {loading && (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Failed to load notifications: {error}
        </Alert>
      )}

      {!loading && !error && notifications.length === 0 && (
        <Alert severity="info">No notifications found.</Alert>
      )}

      {!loading && !error && notifications.map((n) => (
        <NotificationCard
          key={n.ID}
          notification={n}
          isNew={!viewed.has(n.ID)}
          showScore={false}
        />
      ))}

      {/* Pagination */}
      {!loading && notifications.length > 0 && (
        <Box display="flex" justifyContent="center" mt={3}>
          <Pagination
            count={page + (notifications.length === PAGE_SIZE ? 1 : 0)}
            page={page}
            onChange={(_, val) => setPage(val)}
            color="primary"
          />
        </Box>
      )}
    </Container>
  );
}