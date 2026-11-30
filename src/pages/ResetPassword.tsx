import React, { useState } from 'react';
import ValidatedInput from '../components/ValidatedInput';
import { Alert, Avatar, Box, Button, Container, CssBaseline, Grid, Stack, Typography } from '@mui/material';
import CustomAlert from '../components/CustomAlert';
import Loader from '../components/Loader';
import AccountCircleSharpIcon from "@mui/icons-material/AccountCircleSharp";
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { auth } from "../App";
import { verifyPasswordResetCode, confirmPasswordReset } from 'firebase/auth';

type FormInput = {
    newPassword: string;
    confirmPassword: string;
};

type ActionProps = {
    actionCode?: string | null;
  };

const ResetPassword: React.FC<ActionProps> = ({actionCode}) => {
    const {
        handleSubmit,
        formState: { errors },
        control,
    } = useForm<FormInput>();

    const [openError, setOpenError] = useState<boolean>(false);
    const [noPasswordMatch, setNoPasswordMatch] = useState<boolean>(false);
    const [resetting, setResetting] = useState<boolean>(false);
    const [passwordWasReset, setPasswordWasReset] = useState<boolean>(false);

    const handleClose = (
        event?: React.SyntheticEvent | Event,
        reason?: string
    ) => {
        if (reason === "clickaway") {
            return;
        }

        setOpenError(false);
    };

    const handleNoPasswordMatchClose = (
        event?: React.SyntheticEvent | Event,
        reason?: string
    ) => {
        if (reason === "clickaway") {
            return;
        }

        setNoPasswordMatch(false);
    };

    const onSubmit = async (data: FormInput) => {
        setResetting(true);
        const { newPassword, confirmPassword } = data;
        // Perform password update logic here
        if (newPassword === confirmPassword) {
            try {
                if (actionCode) {
                    const email = await verifyPasswordResetCode(auth, actionCode);
                    if (email) {
                    console.log('Password reset code is valid for email:', email);
                    await confirmPasswordReset(auth, actionCode, newPassword);
                    setPasswordWasReset(true);
                    setResetting(false);
                    }

                }
            } catch (error) {
                console.error(error);
                if (error) {
                    setOpenError(true);
                    setResetting(false);
                }
            }
        } else {
            // Passwords do not match, show error message
            console.log('Passwords do not match');
            setNoPasswordMatch(true);
            setResetting(false);
        }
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
                        Reset Password
                    </Typography>
                    {!passwordWasReset ? (<Box
                        component="form"
                        onSubmit={handleSubmit(onSubmit)}
                        noValidate
                        sx={{ mt: 1 }}
                    >
                        <ValidatedInput
                            label="New Password"
                            id="newPassword"
                            error={!!errors.newPassword}
                            control={control}
                            errorText="Please provide a valid Password. Password must be at least 8 characters long"
                            rules={{
                                required: true,
                                minLength: 8,
                            }}
                            type="password"
                            margin='normal'
                        />
                        <ValidatedInput
                            label="Confirm Password"
                            id="confirmPassword"
                            error={!!errors.confirmPassword}
                            control={control}
                            errorText="Please provide a valid Password."
                            rules={{
                                required: true,
                            }}
                            type="password"
                            margin='normal'
                        />
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            sx={{ mt: 3, mb: 2 }}
                        >
                            Save Password
                        </Button>
                        <Grid container>
                            <Grid item xs>
                                <Typography variant="body2">
                                    <Link to="/sign-in">Remember your password?</Link>
                                </Typography>
                            </Grid>
                        </Grid>
                    </Box>) : (<Stack sx={{ width: '100%', mt: 5 }} spacing={2}>
                        <Alert severity="success">Password has been successfully updated!</Alert>
                        <Typography align="center" variant="body1" gutterBottom sx={{ mb: 5, mt: 2 }}>
                            You can sign in <Link to="/sign-in">here</Link>.
                        </Typography>
                    </Stack>)}
                </Box>
                <Loader loading={resetting} />
                <CustomAlert
                    open={openError}
                    severity="error"
                    message="We had an error with your attempt to save your new password. Please try again."
                    handleClose={handleClose}
                />
                <CustomAlert
                    open={noPasswordMatch}
                    severity="error"
                    message="Passwords do not match. Please try again."
                    handleClose={handleNoPasswordMatchClose}
                />
            </Container>
        </>
    );
};

export default ResetPassword;
