import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Typography,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import CssBaseline from "@mui/material/CssBaseline";
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

import moment, { Moment } from "moment";

//Firebase
import { firebaseApp } from "../App";
import { getFirestore, doc, addDoc, collection, getDocs, Timestamp, updateDoc} from "firebase/firestore";
import { useDocumentOnce } from "react-firebase-hooks/firestore";

//Components
import Loader from "../components/Loader";
import Calendar from "../components/Calendar";
import AppointmentModal from "../components/AppointmentModal";
import ConfirmationCard from "../components/ConfirmationCard";
import TimeTab, { TimeObj } from "../components/TimeTab";


//Firebase
import { db } from "../App";

//API/Utils
import { getAvailableTimes } from "../api";
import { getCurrentUser } from "../utils/user";
import { calculateEndTime } from "../utils/times";
import axios from "axios";

const BookAppointment: React.FC = () => {
  let params = useParams();
  const [snapshot, loading] = useDocumentOnce(
    doc(getFirestore(firebaseApp), "services", params.serviceId || "")
  );

  const [date, setDate] = React.useState<Date | null>(new Date());
  const [openDialog, setOpenDialog] = useState(false);
  const [pageLoading, setpageLoading] = useState(true);
  const [blackoutDates, setblackoutDates] = useState<any[] | null>([]);
  const [availableTimes, setavailableTimes] = useState<TimeObj[] | null>([]);
  const [selectedTime, setselectedTime] = useState<TimeObj>({
    time_slot: "9:00 am",
    actual_time: new Date(),
  });

  //Navigate
  let navigate = useNavigate();

  //Use Effects
  useEffect(() => {
    const fetchBlackoutDates = async () => {
      const querySnapshot = await getDocs(collection(db, "blackout_dates"));
      let BlackoutDates: any[] = [];
      querySnapshot.forEach((document: { data: () => any; }) => {
        BlackoutDates.push(document.data());
      });

      setblackoutDates(BlackoutDates);
    };

    fetchBlackoutDates().catch((error) => {
      console.error(error);
    });
  }, []);

  useEffect(() => {
    const fetchAvailableTimes = async () => {
      const avail_times = await getAvailableTimes(date);
      setavailableTimes(avail_times);
      setpageLoading(false);
    };

    fetchAvailableTimes().catch((error) => {
      console.error(error);
    });
  }, [date]);

  const handleDateSelected = (dateObj: TimeObj) => {
    setselectedTime(dateObj);
    setOpenDialog(true);
  };

  const handleClose = () => {
    setOpenDialog(false);
  };

  const submitAppointment = async () => {
    setpageLoading(true);
    let user = await getCurrentUser();
    const startDate = selectedTime?.actual_time;
    const endDate = calculateEndTime(
      snapshot?.data()?.duration,
      selectedTime?.actual_time
    );

    let fullName = `${user?.firstName} ${user?.lastName}`;
    let email = user?.emailAddress;
    let service = snapshot?.data()?.title;
    let time = selectedTime?.time_slot;
    let summary = `${service} for ${fullName}`;

    //Get service reference and add appointment to database
    const serviceRef = doc(db, "services", `${snapshot?.id}`);
    const appointmentRef = await addDoc(collection(db, "appointments"), {
      userId: user?.userId,
      serviceRef,
      startDate: Timestamp.fromDate(startDate),
      endDate : Timestamp.fromDate(endDate),
      notes: "",
    });

    if (appointmentRef) {
      try {
        const { data: appointment } = await axios.post(
          "https://us-central1-naild-it-scheduler.cloudfunctions.net/api/appointment",
          {
            description: `${snapshot?.data()?.description}`,
            startDate: selectedTime?.actual_time,
            endDate,
            summary,
          }
        );

        if (appointment) {
          await updateDoc(appointmentRef, {
            googleEventId: appointment?.data?.iCalUID,
          });
          const { data: sentEmail } = await axios.post(
            "https://us-central1-naild-it-scheduler.cloudfunctions.net/api/email",
            {
              name: fullName,
              email,
              service,
              time,
              summary,
              appointmentDate: moment(startDate).format("dddd, MMMM Do YYYY"),
            }
          );

          if (sentEmail) console.log(sentEmail);
        }
      } catch (err) {
        console.error(err);
      }
    }

    navigate("/appointment-confirmed", {
      state: {
        service: snapshot?.data()?.title,
        date: date,
        time: selectedTime?.time_slot,
      },
    });
  };

  const onDateChange = async (value: any) => {
    setpageLoading(true);
    setDate(value?._d);
  };

  const getBlackoutDates = (day: Moment) => {
    let disabledDates = blackoutDates?.length
      ? blackoutDates?.map((bd) => bd?.date_of_day)
      : [];

    return (
      moment(day).day() === 0 ||
      disabledDates?.includes(moment(day).format("YYYY-MM-DD"))
    );
  };

  return (
    <Container maxWidth={false} component="main" sx={{ pt: 8, pb: 6 }}>
      <CssBaseline />
      <Typography
        component="h1"
        variant="h5"
        align="center"
        color="text.secondary"
        gutterBottom
        sx={{ mt: 4 }}
      >
        Pick a date and time
      </Typography>
      <Box
        sx={{
          marginTop: 7,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Grid container spacing={3}>
          <Grid item lg={5} md={12} xl={9} xs={12}>
            <ConfirmationCard
              snapshot={snapshot}
              title={snapshot?.data()?.title}
              photoUrl={snapshot?.data()?.photoUrl}
              duration={snapshot?.data()?.duration}
              price={snapshot?.data()?.price}
              description={snapshot?.data()?.description}
            />
          </Grid>
          <Grid item lg={4} md={6} xl={3} xs={12}>
            <Card variant="outlined">
              <CardHeader
                title={`Book on ${moment(date).format("MMMM Do, YYYY")}`}
              />
              <Divider />
              <CardContent>
                <Box
                  sx={{
                    // height: 300,
                    position: "relative",
                  }}
                />
                <Calendar
                  date={date}
                  onChange={onDateChange}
                  shouldDisableDate={getBlackoutDates}
                />
              </CardContent>
            </Card>
          </Grid>
          <Grid item lg={3} md={6} xl={3} xs={12}>
            <TimeTab
              times={availableTimes}
              handleDateSelected={handleDateSelected}
            />
          </Grid>
        </Grid>
      </Box>
      <Dialog open={openDialog} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>Your Nail Appointment</DialogTitle>
        <DialogContent dividers>
          <AppointmentModal
            title={snapshot?.data()?.title}
            price={snapshot?.data()?.price}
            date={moment(date).format("MMMM Do, YYYY")}
            time={selectedTime?.time_slot}
            prompt="Would you like to confirm this appointment?"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={submitAppointment}>Confirm</Button>
        </DialogActions>
      </Dialog>
      <Divider sx={{ mt: 5 }} />
      <Loader loading={loading} />
      <Loader loading={pageLoading} />
    </Container>
  );
};




export default BookAppointment;
