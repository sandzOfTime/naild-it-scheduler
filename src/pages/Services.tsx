import React, { useEffect, useState } from "react";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import Stack from "@mui/material/Stack";

import { firebaseApp } from "../App";
import { getFirestore, collection } from "firebase/firestore";
import { useCollectionOnce } from "react-firebase-hooks/firestore";
import { HashLink } from "react-router-hash-link";
import { useLocation } from "react-router-dom";

//Components
import ServiceCard from "../components/ServiceCard";
import Loader from "../components/Loader";
import CustomAlert from "../components/CustomAlert";

//Redux Hooks
import { useAppDispatch, useAppSelector } from "../app/hooks";

import { stopSpinner } from "../slices/authLoadSlice";

type LocationProps = {
  state: {
    welcome_message: string;
  };
};

const Services: React.FC = () => {
  const [snapshot, loading] = useCollectionOnce(
    collection(getFirestore(firebaseApp), "services")
  );
  const authLoading = useAppSelector((state) => state.authLoad.loading);
  const dispatch = useAppDispatch();
  const [welcomeMessage, setWelcomeMessage] = useState<string>("");

  let location = useLocation() as LocationProps;

  useEffect(() => {
    if (authLoading) {
      dispatch(stopSpinner());
    }

    setWelcomeMessage(location?.state?.welcome_message);
  }, [authLoading, dispatch, location]);

  const handleClose = () => () => {
    setWelcomeMessage("");
  };

  return (
    <>
      {/* Hero unit */}
      <Box
        sx={{
          bgcolor: "background.paper",
          pt: 8,
          pb: 6,
          mt: 15,
        }}
      >
        <Container maxWidth="sm">
          <Typography
            component="h1"
            variant="h4"
            align="center"
            color="text.primary"
            gutterBottom
          >
            Welcome to Lashan Nail'd It!
          </Typography>
          <Typography
            variant="h6"
            align="center"
            color="text.secondary"
            paragraph
          >
            Our aim is to deliver perfection, one nail at a time😍. Check out
            some of the services that we offer!
          </Typography>
          <Stack
            sx={{ pt: 4 }}
            direction="row"
            spacing={2}
            justifyContent="center"
          >
            <HashLink to="#popServices">
              <Button
                variant="contained"
                size="large"
                endIcon={<ArrowDownwardIcon />}
                color="secondary"
              >
                Browse Services
              </Button>
            </HashLink>
          </Stack>
        </Container>
      </Box>
      <Container sx={{ py: 8 }} maxWidth="md">
        <Divider id="popServices" textAlign="left" sx={{ mb: 2 }}>
          Popular Services
        </Divider>
        {/* End hero unit */}
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          {snapshot &&
            snapshot.docs.map((doc) => {
              const service = doc.data();
              return (
                <Grid key={service?.title} item xs={6}>
                  <ServiceCard
                    title={service?.title}
                    duration={service?.duration}
                    price={service?.price}
                    description={service?.description}
                    photoUrl={service?.photoUrl}
                    serviceId={doc?.id}
                  />
                </Grid>
              );
            })}
        </Grid>
      </Container>
      <Box
        component="section"
        aria-labelledby="inspiration-heading"
        sx={{
          bgcolor: "#000000",
          background: "linear-gradient(120deg, #000000 0%, #D916CC 100%)",
          color: "#FFFFFF",
          py: { xs: 6, md: 8 },
          textAlign: "center",
        }}
      >
        <Container maxWidth="md">
          <Typography
            id="inspiration-heading"
            component="h2"
            variant="h4"
            color="#000000"
            gutterBottom
            sx={{
              fontFamily: '"Gill Sans", sans-serif',
              fontWeight: 400,
              fontSize: { xs: "2.00rem", md: "2.75rem" },
              lineHeight: 1.4,
            }}
          >
            Delivering perfection, one nail at a time
          </Typography>
        </Container>
      </Box>
      <Divider />
      <Loader loading={loading} />
      <CustomAlert
        open={!!welcomeMessage}
        severity="success"
        message={welcomeMessage}
        handleClose={handleClose}
      />
    </>
  );
};
export default Services;
