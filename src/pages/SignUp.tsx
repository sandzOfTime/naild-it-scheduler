import React, { useEffect, useState } from "react";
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
import { InputAdornment } from "@mui/material";

import { Link, useNavigate } from "react-router-dom";

import { useForm } from "react-hook-form";
import "../utils/string.extensions";

//Components
import Loader from "../components/Loader";
import CustomAlert from "../components/CustomAlert";
import ValidatedInput from "../components/ValidatedInput";

import { useCreateUserWithEmailAndPassword } from "react-firebase-hooks/auth";
import { auth } from "../App";

//Firebase
import {db} from "../App";
import { collection, doc, getDocs, query, setDoc, where } from "firebase/firestore";

type FormInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phoneNumber: number;
};

export default function SignUp() {
  const {
    handleSubmit,
    formState: { errors },
    control,
  } = useForm<FormInput>();

  const [open, setOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState(
    "We couldn't create your account. Please try again."
  );
  const [createUserWithEmailAndPassword, user, loading] =
    useCreateUserWithEmailAndPassword(auth, {sendEmailVerification: true});

  let navigate = useNavigate();

  const handleClose = (
    event?: React.SyntheticEvent | Event,
    reason?: string
  ) => {
    if (reason === "clickaway") {
      return;
    }

    setOpen(false);
  };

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

  const onSubmit = async (data: FormInput) => {
    const { email, password } = data;

    try {
      setAlertMessage("We couldn't create your account. Please try again.");
      await ensureEmailIsAvailable(email);

      //Attempt to create user and store user data in Database
      await createUserWithEmailAndPassword(email.trim().toLowerCase(), password);
    } catch (error) {
      console.error(error);
      setAlertMessage(
        error instanceof Error
          ? error.message
          : "We couldn't create your account. Please try again."
      );
      setOpen(true);
    }
  };

  useEffect(() => {
    const createUser = async ({
      firstName,
      lastName,
      email,
      phoneNumber,
    }: any) => {
      try {
        const normalizedEmail = email.trim().toLowerCase();
        await ensureEmailIsAvailable(normalizedEmail, user?.user?.uid);

        await setDoc(doc(db, "users", `${user?.user?.uid}`), {
          firstName: firstName,
          lastName: lastName,
          phoneNumber: phoneNumber,
          emailAddress: normalizedEmail,
          isEmailVerified: false,
          authProvider: "BasicAuth",
          userId: user?.user?.uid,
        });

          navigate("/sign-up-verify");
      } catch (error) {
        console.error(error);
        setAlertMessage(
          error instanceof Error
            ? error.message
            : "We couldn't create your account. Please try again."
        );
        setOpen(true);
      }
    };

    if (user) {
      createUser(control?._formValues).catch(console.error);
    }
  }, [user, control?._formValues, navigate]);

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
            Sign up
          </Typography>
          <Box
            component="form"
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            sx={{ mt: 3 }}
          >
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <ValidatedInput
                  label="First Name"
                  id="firstName"
                  error={!!errors.firstName}
                  control={control}
                  errorText="Please provide a valid First Name"
                  rules={{ required: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <ValidatedInput
                  label="Last Name"
                  id="lastName"
                  error={!!errors.lastName}
                  control={control}
                  errorText="Please provide a valid Last Name"
                  rules={{ required: true }}
                />
              </Grid>
              <Grid item xs={12}>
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
                  type="email"
                />
              </Grid>
              <Grid item xs={12}>
                <ValidatedInput
                  label="Password"
                  id="password"
                  error={!!errors.password}
                  control={control}
                  errorText="Please provide a valid Password. Password must be at least 8 characters long"
                  rules={{
                    required: true,
                    minLength: 8,
                  }}
                  type="password"
                />
              </Grid>
              <Grid item xs={12}>
                <ValidatedInput
                  label="Phone Number"
                  id="phoneNumber"
                  error={!!errors.phoneNumber}
                  control={control}
                  errorText="Please provide a valid Phone Number"
                  rules={{
                    required: true,
                    maxLength: 7,
                    pattern: /^[1-9]([\\s-]?\d){3,6}$/,
                  }}
                  type="tel"
                  startAdornment={
                    <InputAdornment position="start">+1(242)</InputAdornment>
                  }
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Checkbox value="allowExtraEmails" color="primary" />
                  }
                  label="I want to receive marketing promotions and updates via email."
                />
              </Grid>
            </Grid>
            {loading && !user ? (
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2 }}
                disabled
              >
                Signing up user...
              </Button>
            ) : (
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2 }}
              >
                Sign Up
              </Button>
            )}
            <Grid container justifyContent="flex-end">
              <Grid item>
                <Typography variant="body2">
                  <Link to="/sign-in">Already have an account? Sign in</Link>
                </Typography>
              </Grid>
            </Grid>
          </Box>
        </Box>
        <Loader loading={loading} />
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
