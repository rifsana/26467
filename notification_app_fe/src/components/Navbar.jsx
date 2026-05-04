import React from "react";
import {
  AppBar, Toolbar, Typography, Button, Box
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import StarIcon from "@mui/icons-material/Star";
import { useNavigate, useLocation } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <AppBar position="sticky" color="primary" elevation={2}>
      <Toolbar>
        <NotificationsIcon sx={{ mr: 1 }} />
        <Typography variant="h6" fontWeight={700} sx={{ flexGrow: 1 }}>
          Campus Notifications
        </Typography>
        <Box display="flex" gap={1}>
          <Button
            color="inherit"
            startIcon={<NotificationsIcon />}
            onClick={() => navigate("/")}
            variant={location.pathname === "/" ? "outlined" : "text"}
            sx={{ borderColor: "white", color: "white", minWidth: 0 }}
          >
            <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>All</Box>
          </Button>
          <Button
            color="inherit"
            startIcon={<StarIcon />}
            onClick={() => navigate("/priority")}
            variant={location.pathname === "/priority" ? "outlined" : "text"}
            sx={{ borderColor: "white", color: "white", minWidth: 0 }}
          >
            <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>Priority Inbox</Box>
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}