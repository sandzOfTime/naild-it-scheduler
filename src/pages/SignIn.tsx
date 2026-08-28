import React, { useState, useEffect } from "react";
import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";
import CssBaseline from "@mui/material/CssBaseline";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import AccountCircleSharpIcon from "@mui/icons-material/AccountCircleSharp";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import Divider from '@mui/material/Divider';

//Components
import Loader from "../components/Loader";
import CustomAlert from "../components/CustomAlert";
import ValidatedInput from "../components/ValidatedInput";

import { Link, useNavigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useSignInWithEmailAndPassword } from "react-firebase-hooks/auth";
import {
  FacebookAuthProvider,
  GoogleAuthProvider,
  User,
  signOut,
  signInWithPopup,
} from "firebase/auth";
import { collection, doc, getDocs, query, setDoc, where } from "firebase/firestore";
import { auth, db } from "../App";
import { FacebookIcon, GoogleIcon } from "../utils/CustomIcons";

type FormInput = {
  email: string;
  password: string;
};

type LocationProps = {
  state: {
    from: Location;
  };
};

export default function SignIn() {
  const {
    handleSubmit,
    formState: { errors },
    control,
  } = useForm<FormInput>();

  const [open, setopen] = useState(false);
  const [alertMessage, setAlertMessage] = useState(
    "We had an error with your attempt to sign in. Please try again."
  );
  const [socialLoading, setSocialLoading] = useState(false);
  const [signInWithEmailAndPassword, user, loading, error] =
    useSignInWithEmailAndPassword(auth);

  const ensureEmailIsAvailable = async (
    email: string,
    currentUserId?: string
  ) => {
    const normalizedEmail = email.trim().toLowerCase();
    const existingUsersQuery = query(
      collection(db, "users"),
      where("emailAddress", "==", normalizedEmail)
    );
    const existingUsersSnapshot = await getDocs(existingUsersQuery);
    const conflictingUser = existingUsersSnapshot.docs.find(
      (snapshot) => snapshot.id !== currentUserId
    );

    if (conflictingUser) {
      throw new Error("A user with this email address already exists.");
    }
  };

  const syncSocialUser = async (signedInUser: User) => {
    if (!signedInUser.email) {
      throw new Error("We couldn't read an email address from that provider.");
    }

    const [firstName = "", ...lastNameParts] =
      signedInUser.displayName?.split(" ") || [];
    const providerId = signedInUser.providerData[0]?.providerId;
    const authProvider =
      providerId === "facebook.com" ? "Facebook" : "Google";
    const normalizedEmail = signedInUser.email.trim().toLowerCase();

    await ensureEmailIsAvailable(normalizedEmail, signedInUser.uid);

    await setDoc(
      doc(db, "users", signedInUser.uid),
      {
        firstName,
        lastName: lastNameParts.join(" "),
        phoneNumber: "",
        emailAddress: normalizedEmail,
        isEmailVerified: signedInUser.emailVerified,
        authProvider,
        userId: signedInUser.uid,
      },
      { merge: true }
    );
  };

  const signInWithSocialProvider = async (
    provider: GoogleAuthProvider | FacebookAuthProvider
  ) => {
    setSocialLoading(true);

    try {
      const { user: signedInUser } = await signInWithPopup(auth, provider);
      await syncSocialUser(signedInUser);
    } catch (socialError) {
      console.error(socialError);
      await signOut(auth).catch(console.error);
      setAlertMessage(
        socialError instanceof Error
          ? socialError.message
          : "We couldn't sign you in with that provider. Please try again."
      );
      setopen(true);
    } finally {
      setSocialLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await signInWithSocialProvider(provider);
  };

  const handleFacebookSignIn = async () => {
    const provider = new FacebookAuthProvider();
    provider.setCustomParameters({ display: "popup" });
    await signInWithSocialProvider(provider);
  };

  const onSubmit = (data: FormInput) => {
    const { email, password } = data;
    setAlertMessage(
      "We had an error with your attempt to sign in. Please try again."
    );
    signInWithEmailAndPassword(email, password);
  };

  let navigate = useNavigate();

  let location = useLocation() as LocationProps;

  const from = location.state?.from?.pathname || "/";

  const handleClose = (
    event?: React.SyntheticEvent | Event,
    reason?: string
  ) => {
    if (reason === "clickaway") {
      return;
    }

    setopen(false);
  };

  useEffect(() => {
    if (user) {
      navigate(from);
    }

    if (error) {
      setAlertMessage(
        "We had an error with your attempt to sign in. Please try again."
      );
      setopen(true);
    }
  }, [user, error, from, navigate]);

  return (
    <>
      <Container component="main" maxWidth="xs">
        <CssBaseline />
        <Box
          sx={{
            marginTop: 15,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <Avatar sx={{ m: 1, bgcolor: "secondary.main" }}>
            <AccountCircleSharpIcon />
          </Avatar>
          <Typography component="h1" variant="h5">
            Sign in
          </Typography>
          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            sx={{ mt: 1 }}
          >
            <ValidatedInput
              label="Email"
              id="email"
              error={!!errors.email}
              control={control}
              errorText="Please provide a valid Email"
              rules={{
                required: true,
                pattern:
                  /^(([^<>()\]\\.,;:\s@"]+(\.[^<>()\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
              }}
              margin="normal"
              type="email"
            />
            <ValidatedInput
              label="Password"
              id="password"
              error={!!errors.password}
              control={control}
              errorText="Please provide a valid Password"
              rules={{ required: true }}
              margin="normal"
              type="password"
            />
            <FormControlLabel
              control={<Checkbox value="remember" color="primary" />}
              label="Remember me"
            />
            {loading || socialLoading ? (
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2 }}
                disabled
              >
                Logging in user...
              </Button>
            ) : (
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2 }}
              >
                Sign In
              </Button>
            )}
            <Grid container>
              <Grid item xs>
                <Typography variant="body2">
                  <Link to="/forgot-password">Forgot password?</Link>
                </Typography>
              </Grid>
              <Grid item>
                <Typography variant="body2">
                  <Link to="/sign-up">{"Don't have an account? Sign Up"}</Link>
                </Typography>
              </Grid>
            </Grid>
          <Divider sx={{mt: 2}}>or</Divider>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 3 }}>
            <Button
              fullWidth
              variant="outlined"
              onClick={handleGoogleSignIn}
              startIcon={<GoogleIcon />}
              disabled={loading || socialLoading}
            >
              Sign in with Google
            </Button>
            <Button
              fullWidth
              variant="outlined"
              onClick={handleFacebookSignIn}
              startIcon={<FacebookIcon />}
              disabled={loading || socialLoading}
            >
              Sign in with Facebook
            </Button>
          </Box>
          </Box>
        </Box>
        <Loader loading={loading || socialLoading} />
        <CustomAlert
          open={open}
          severity="error"
          message={alertMessage}
          handleClose={handleClose}
        />
      </Container>
    </>
  );
}
