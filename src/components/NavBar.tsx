import React, { useEffect, useState } from "react";
import AppBar from "@mui/material/AppBar";

import Toolbar from "@mui/material/Toolbar";

import Button from "@mui/material/Button";
import Avatar from "@mui/material/Avatar";
import { IconButton } from "@mui/material";
import MenuItem from "@mui/material/MenuItem";
import Menu from "@mui/material/Menu";

import GlobalStyles from "@mui/material/GlobalStyles";
import CssBaseline from "@mui/material/CssBaseline";
import Box from "@mui/material/Box";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../App";
import { signOut } from "firebase/auth";

//Logo
import Logo from "../assets/logo.png";

//Redux Hooks
import { useAppDispatch, useAppSelector } from "../app/hooks";

import { loadSpinner, stopSpinner } from "../slices/authLoadSlice";
import useCurrentUser from "../hooks/useCurrentUser";
import Loader from "./Loader";

const NavBar: React.FC = () => {
  let navigate = useNavigate();
  const [user, loading] = useCurrentUser(auth);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const dispatch = useAppDispatch();
  const authLoading = useAppSelector((state) => state.authLoad.loading);
  const [logoutComplete, setLogoutComplete] = useState(false);

  useEffect(() => {
    console.log("logoutComplete:", logoutComplete);
    console.log("authLoading:", authLoading);
    console.log("loading:", loading);
    console.log("user:", user);
    if (logoutComplete && !authLoading && !loading && !user) {
      setLogoutComplete(false);
      navigate("/");
    }
  }, [logoutComplete, authLoading, loading, user, navigate]);


  const handleMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    console.log(event);
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const logout = async () => {
    setAnchorEl(null);
    dispatch(loadSpinner());
    try {
      await signOut(auth);
      setLogoutComplete(true);
    } catch (error) {
      console.error("Unable to sign out:", error);
    } finally {
      dispatch(stopSpinner());
    }
  };

  const goToAccount = () => {
    navigate("/my-account");
    setAnchorEl(null);
  };

  const goToAppointments = () => {
    navigate("/my-appointments");
    setAnchorEl(null);
  }

  return (
    <>
      <GlobalStyles
        styles={{ ul: { margin: 0, padding: 0, listStyle: "none" } }}
      />
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
          bgcolor: "black",
        }}
        enableColorOnDark
      >
        <Toolbar sx={{ flexWrap: "wrap" }}>
          <Link to="/">
            <Box
              component="img"
              sx={{
                height: 48,
                mr: 2,
              }}
              alt="Nail'd it"
              src={Logo}
            />
          </Link>
          <Box sx={{ flexGrow: 1 }} />
          <Button
            onClick={() => { }}
            sx={{ my: 2, color: "white", display: "block", mr: 2 }}
          >
            Contact Us
          </Button>
          {!user || !user.isEmailVerified ? (
            <Link to="sign-in">
              <Button
                variant="outlined"
                sx={{ my: 1, mx: 1.5, color: "white" }}
              >
                Sign In
              </Button>
            </Link>
          ) : (
            <Box sx={{ flexGrow: 0 }}>
              <IconButton
                size="large"
                aria-label="account of current user"
                aria-controls="menu-appbar"
                aria-haspopup="true"
                onClick={handleMenu}
                color="inherit"
              >
                {!user?.photoUrl ? (<Avatar>{user?.firstName?.charAt(0).toUpperCase()}</Avatar>) : (
                  <Avatar src={user?.photoUrl} alt={user?.emailAddress} />
                )}
              </IconButton>
              <Menu
                id="menu-appbar"
                anchorEl={anchorEl}
                anchorOrigin={{
                  vertical: "top",
                  horizontal: "right",
                }}
                keepMounted
                transformOrigin={{
                  vertical: "top",
                  horizontal: "right",
                }}
                open={Boolean(anchorEl)}
                onClose={handleClose}
              >
                <MenuItem onClick={goToAccount}>My Account</MenuItem>
                <MenuItem onClick={goToAppointments}>My Appointments</MenuItem>
                <MenuItem onClick={logout}>Sign out</MenuItem>
              </Menu>
            </Box>
          )}
        </Toolbar>
        <Loader loading={loading || authLoading} />
      </AppBar>
    </>
  );
};
export default NavBar;
