import React from "react";
import {
  Card, CardContent, Typography, Chip, Box, Tooltip
} from "@mui/material";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import WorkIcon from "@mui/icons-material/Work";
import FiberNewIcon from "@mui/icons-material/FiberNew";
import { Log } from "../middleware/logger";

const TYPE_CONFIG = {
  Placement: { color: "success", icon: <WorkIcon fontSize="small" /> },
  Result: { color: "warning", icon: <EmojiEventsIcon fontSize="small" /> },
  Event: { color: "info", icon: <NotificationsActiveIcon fontSize="small" /> },
};

function formatTime(ts) {
  const date = new Date(ts);
  return date.toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export default function NotificationCard({ notification, isNew, showScore }) {
  const config = TYPE_CONFIG[notification.Type] || { color: "default", icon: null };

  const handleClick = async () => {
    await Log("frontend", "info", "component",
      `User viewed notification ID: ${notification.ID}, Type: ${notification.Type}`);
  };

  return (
    <Card
      onClick={handleClick}
      sx={{
        mb: 1.5,
        border: isNew ? "2px solid #1976d2" : "1px solid #e0e0e0",
        backgroundColor: isNew ? "#f0f7ff" : "#fff",
        transition: "box-shadow 0.2s",
        cursor: "pointer",
        "&:hover": { boxShadow: 4 },
        borderRadius: 2,
      }}
    >
      <CardContent sx={{ py: 1.5, "&:last-child": { pb: 1.5 } }}>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={1}>
            <Chip
              icon={config.icon}
              label={notification.Type}
              color={config.color}
              size="small"
              variant="filled"
            />
            {isNew && (
              <Tooltip title="New notification">
                <FiberNewIcon color="primary" fontSize="small" />
              </Tooltip>
            )}
          </Box>
          <Box display="flex" alignItems="center" gap={1}>
            {showScore && (
              <Chip
                label={`Score: ${notification._score?.toFixed(2)}`}
                size="small"
                variant="outlined"
                color="secondary"
              />
            )}
            <Typography variant="caption" color="text.secondary">
              {formatTime(notification.Timestamp)}
            </Typography>
          </Box>
        </Box>
        <Typography variant="body1" mt={1} fontWeight={isNew ? 600 : 400}>
          {notification.Message}
        </Typography>
        <Typography variant="caption" color="text.disabled">
          ID: {notification.ID}
        </Typography>
      </CardContent>
    </Card>
  );
}