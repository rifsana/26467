import React, { useState, useEffect, useCallback } from "react";
import {
  Box, Container, Typography, CircularProgress, Alert,
  TextField, Button, Divider, ToggleButtonGroup, ToggleButton,
  Chip
} from "@mui/material";
import NotificationCard from "../components/NotificationCard";
import { fetchNotifications } from "../api/notifications";
import { getTopNPriority } from "../utils/priorityAlgorithm";
import { Log } from "../middleware/logger";

const TYPES = ["All", "Event", "Result", "Placement"];

function getViewedSet() {
  try {
    return new Set(JSON.parse(localStorage.getItem("viewedIds") || "[]"));
  } catch { return new Set(); }
}
function saveViewed(set) {
  localStorage.setItem("viewedIds", JSON.stringify([...set]));
}

export default function PriorityInboxPage() {
  const [allNotifications, setAllNotifications] = useState([]);
  const [priorityList, setPriorityList]         = useState([]);
  const [loading, setLoading]                   = useState(true);
  const [error, setError]                       = useState(null);
  const [topN, setTopN]                         = useState(10);
  const [inputN, setInputN]                     = useState("10");
  const [typeFilter, setTypeFilter]             = useState("All");
  const [viewed, setViewed]                     = useState(getViewedSet);

  // Fetch ALL notifications (no pagination, large limit)
  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await Log("frontend", "info", "page",
        `Priority Inbox: fetching all notifications for priority computation`);

      const data = await fetchNotifications({ limit: 100, page: 1 });
      setAllNotifications(data);

      await Log("frontend", "info", "page",
        `Priority Inbox: fetched ${data.length} notifications total`);
    } catch (err) {
      setError(err.message);
      await Log("frontend", "error", "page",
        `Priority Inbox fetch failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  // Recompute priority whenever allNotifications, topN, or filter changes
  useEffect(() => {
    if (!allNotifications.length) return;

    const filtered = typeFilter === "All"
      ? allNotifications
      : allNotifications.filter((n) => n.Type === typeFilter);

    getTopNPriority(filtered, topN).then((result) => {
      setPriorityList(result);

      // Mark as viewed
      const newViewed = new Set(viewed);
      result.forEach((n) => newViewed.add(n.ID));
      setViewed(newViewed);
      saveViewed(newViewed);
    });
  }, [allNotifications, topN, typeFilter]);

  const handleApplyN = async () => {
    const val = parseInt(inputN, 10);
    if (isNaN(val) || val < 1) return;
    setTopN(val);
    await Log("frontend", "info", "component",
      `User changed top-N to: ${val}`);
  };

  const handleTypeChange = async (_, newType) => {
    if (!newType) return;
    setTypeFilter(newType);
    await Log("frontend", "info", "component",
      `Priority filter changed to: ${newType}`);
  };

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={700} mb={0.5}>
        ⭐ Priority Inbox
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={2}>
        Top notifications ranked by type (Placement &gt; Result &gt; Event) and recency.
        Blue = new/unread.
      </Typography>

      {/* Top N control */}
      <Box display="flex" alignItems="center" gap={2} mb={2}>
        <TextField
          label="Show top N"
          type="number"
          size="small"
          value={inputN}
          onChange={(e) => setInputN(e.target.value)}
          inputProps={{ min: 1, max: 100 }}
          sx={{ width: 140 }}
        />
        <Button variant="contained" size="small" onClick={handleApplyN}>
          Apply
        </Button>
        <Chip label={`Showing top ${topN}`} color="primary" size="small" />
      </Box>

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

      {loading && (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error">Failed to load: {error}</Alert>
      )}

      {!loading && !error && priorityList.length === 0 && (
        <Alert severity="info">No notifications found for this filter.</Alert>
      )}

      {!loading && !error && priorityList.map((n, idx) => (
        <Box key={n.ID}>
          <Box display="flex" alignItems="center" gap={1} mb={0.5}>
            <Chip label={`#${idx + 1}`} size="small" color="secondary" />
          </Box>
          <NotificationCard
            notification={n}
            isNew={!getViewedSet().has(n.ID)}
            showScore={true}
          />
        </Box>
      ))}
    </Container>
  );
}