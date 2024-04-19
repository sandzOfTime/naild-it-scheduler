import React, { useState } from "react";
import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";
import CssBaseline from "@mui/material/CssBaseline";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import AccountCircleSharpIcon from "@mui/icons-material/AccountCircleSharp";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import { Alert, Stack } from "@mui/material";

//Components
import Loader from "../components/Loader";
import CustomAlert from "../components/CustomAlert";

import { Link} from "react-router-dom";
import { useForm } from "react-hook-form";
import { useSendPasswordResetEmail } from "react-firebase-hooks/auth";
import { auth } from "../App";
import ValidatedInput from "../components/ValidatedInput";

type FormInput = {
    email: string;
};

export default function ForgotPassword() {
    const {
        handleSubmit,
        formState: { errors },
        control,
    } = useForm<FormInput>();

    const [open, setopen] = useState(false);
    const [sendPasswordResetEmail, sending, sendingError] = useSendPasswordResetEmail(
        auth
    );
    const [passwordWasReset, setpasswordWasReset] = useState<boolean>(false);

    const onSubmit = async (data: FormInput) => {
        const { email } = data;
        try {
            await sendPasswordResetEmail(email);
            setpasswordWasReset(true);
        } catch (error) {
            console.error(error);
            if (sendingError) {
                setopen(true);
            }
        }
    };


const handleClose = (
        event?: React.SyntheticEvent | Event,
        reason?: string
    ) => {
        if (reason === "clickaway") {
            return;
        }

        setopen(false);
    };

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
                        Forgot Password
                    </Typography>
                    {!passwordWasReset ? (<Box
                        component="form"
                        onSubmit={handleSubmit(onSubmit)}
                        noValidate
                        sx={{ mt: 1 }}
                    >
                        <Typography align="center" variant="body1" gutterBottom sx={{ mb: 5, mt: 2 }}>
                            Forgot your password? Please enter your email address. You will receive a link to create a new password.
                        </Typography>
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
                            variant="standard"
                        />
                            <Button
                                type="submit"
                                fullWidth
                                variant="contained"
                                sx={{ mt: 3, mb: 2 }}
                            >
                                Reset Password
                            </Button>
                        <Grid container>
                            <Grid item xs>
                                <Typography variant="body2">
                                    <Link to="/sign-in">Remember your password?</Link>
                                </Typography>
                            </Grid>
                        </Grid>
                    </Box>): 
                    (<Stack sx={{ width: '100%', mt: 5 }} spacing={2}>
                        <Alert severity="success">Password reset email has been sent!</Alert>
                        <Typography align="center" variant="body1" gutterBottom sx={{ mb: 5, mt: 2 }}>
                            A password reset email has been sent to your inbox.
                        </Typography>
                    </Stack>)}
                    
                </Box>
                <Loader loading={sending} />
                <CustomAlert
                    open={open}
                    severity="error"
                    message="We had an error with your attempt to reset your password. Please try again."
                    handleClose={handleClose}
                />
            </Container>
        </>
    );
}
