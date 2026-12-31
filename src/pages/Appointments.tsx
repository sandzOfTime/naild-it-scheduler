import React, { useState, useEffect, useMemo } from "react";
import {
    Box,
    Grid,
    InputAdornment,
    Typography,
    OutlinedInput,
    FormControl,
    Tab,
    Stack
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import axios from 'axios';

import useCurrentUser from '../hooks/useCurrentUser';
import TabList from '@mui/lab/TabList';
import TabContext from '@mui/lab/TabContext';
import TabPanel from '@mui/lab/TabPanel';
import AppointmentStack from '../components/thirdParty/AppointmentStack';
import CustomAlert from "../components/CustomAlert";

import ScrollBar from '../components/thirdParty/ScrollBar';
import Loader from "../components/Loader";

import { collection, query, where, getDocs, DocumentReference, getDoc, deleteDoc, doc } from "firebase/firestore";

import { onCancelContext } from "../context/onCancelContext";


//Firebase
import { db } from "../App";
import { auth } from "../App";



export type AppointmentProps = {
    userId: string;
    startDate: any;
    servicePhotoUrl: string;
    notes: string;
    title: string;
    price: string;
    serviceRef: DocumentReference;
    id: string;
    googleEventId?: string;
}


const Appointments = () => {
    const [tabValue, setTabValue] = useState<string>('2');
    const [currentUser, loading] = useCurrentUser(auth);
    const [searchText, setSearchText] = useState<string>("");
    const [appointments, setAppointments] = useState<AppointmentProps[]>([]);
    const [filteredAppointments, setFilteredAppointments] = useState<AppointmentProps[]>([]);
    const [upcomingAppointments, pastAppointments] = useMemo(() => getFilteredAppointments(filteredAppointments), [filteredAppointments]);
    const [openSuccess, setOpenSuccess] = useState<boolean>(false);
    const [openDialog, setOpenDialog] = useState<boolean>(false);
    const [pageLoading, setPageLoading] = useState<boolean>(true);

    const openAppointmentDialog = () => {
        setOpenDialog(true);
    }

    const closeAppointmentDialog = () => {
        setOpenDialog(false);
    }


    useEffect(() => {
        console.log(currentUser);
        if (!currentUser) return;

        const getService = async (serviceRef: DocumentReference) => {
            const serviceSnapshot = await getDoc(serviceRef);
            return serviceSnapshot.data();
        }

        const getAppointments = async () => {
            const q = query(collection(db, "appointments"), where("userId", "==", currentUser?.userId));
            const appointmentsSnapshot = await getDocs(q);
            const appointments = appointmentsSnapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })) as AppointmentProps[];
            for (let appointment of appointments) {
                const service = await getService(appointment.serviceRef);
                appointment.title = service?.title;
                appointment.price = service?.price;
                appointment.servicePhotoUrl = service?.photoUrl;
            }
            return appointments;
        };

        getAppointments().then((appointments) => {
            if (appointments) {
                setPageLoading(false);
                setAppointments(appointments);
                setFilteredAppointments(appointments);
            }
        }).catch((error) => {
            console.error(error);
        });
    }, [currentUser, loading])


    const handleChange = (event: React.SyntheticEvent, newValue: string) => {
        setTabValue(newValue);
    };

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchText(e.target.value);
        const newFilteredAppointments = appointments.filter((appointment) => {
            return appointment.title.toLowerCase().includes(e.target.value.toLowerCase());
        });
        setFilteredAppointments(newFilteredAppointments);
    }

    const handleCancel = async (appointment: AppointmentProps) => {
        try {
            setPageLoading(true);
            const googleEventId = appointments.find((app) => app.id === appointment.id)?.googleEventId;
            if (!googleEventId) {
                throw new Error("Unexpected cancellation response");
            }

            const response = await axios.post(
                "https://us-central1-naild-it-scheduler.cloudfunctions.net/api/delete-appointment",
                { googleEventId }
            );
            if (response.status !== 204) {
                throw new Error(`Unexpected cancellation response: ${response.status}`);
            }

            await deleteDoc(doc(db, "appointments", appointment.id));
            const newAppointments = appointments.filter((app) => app.id !== appointment.id);
            setOpenDialog(false);
            setAppointments(newAppointments);
            setFilteredAppointments(newAppointments);
            setOpenSuccess(true);
        } catch (error) {
            console.error(error);
            console.log("Error deleting appointment");
        } finally {
            setPageLoading(false);
        }

    }


    return (
        <>
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    py: 8,
                    mt: 10,
                    ml: 3
                }}
            >

                <Grid item xs={12} md={5} lg={4}>
                    <Grid container alignItems="center" justifyContent="space-between">
                        <Grid item>
                            <Typography variant="h5">My Appointments</Typography>
                        </Grid>
                        <Grid item />
                    </Grid>
                    <FormControl sx={{ m: 1, width: '25ch' }} variant="outlined">
                        <OutlinedInput
                            id="outlined-adornment-weight"
                            endAdornment={<InputAdornment position="end"><SearchIcon /></InputAdornment>}
                            aria-describedby="outlined-weight-helper-text"
                            placeholder='Search'
                            sx={{ mt: 3, mb: 3 }}
                            value={searchText}
                            onChange={handleSearch}
                        />
                    </FormControl>
                    <TabContext value={tabValue}>
                        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                            <TabList onChange={handleChange} aria-label="appointments tabs">
                                <Tab label="Past" value="1" />
                                <Tab label="Upcoming" value="2" />
                            </TabList>
                        </Box>
                        <TabPanel value="1">
                            {pastAppointments.length > 0 ? <AppointmentList appointments={pastAppointments} handleCancel={handleCancel} openDialog={openDialog} closeAppointmentDialog={closeAppointmentDialog}  openAppointmentDialog={openAppointmentDialog}/> : <NoAppointments status="past" />}
                        </TabPanel>
                        <TabPanel value="2">
                            {upcomingAppointments.length > 0 ? <AppointmentList appointments={upcomingAppointments} handleCancel={handleCancel} openDialog={openDialog} closeAppointmentDialog={closeAppointmentDialog} openAppointmentDialog={openAppointmentDialog} /> : <NoAppointments status="upcoming" />}
                        </TabPanel>
                    </TabContext>
                </Grid>
                <CustomAlert
                    open={openSuccess}
                    severity="success"
                    message="Appointment has been successfully cancelled"
                    handleClose={() => setOpenSuccess(false)}
                />
                <Loader loading={pageLoading} />
            </Box>
        </>
    )

}

type AppointmentListProps = {
    appointments: AppointmentProps[];
    handleCancel: (appointment: AppointmentProps) => void;
    openDialog: boolean;
    closeAppointmentDialog: () => void;
    openAppointmentDialog: () => void;
}


//Create AppointmentList component that takes in an array of appointments and returns a list of AppointmentStack components
const AppointmentList: React.FC<AppointmentListProps> = ({ appointments, handleCancel, openDialog, closeAppointmentDialog, openAppointmentDialog }) => {

    return (
        <ScrollBar>
            <onCancelContext.Provider value={handleCancel}>
                <Stack spacing={7} sx={{ p: 3, pr: 0 }}>
                    {appointments.map((appointment, index) => (
                        <AppointmentStack
                            key={index}
                            image={appointment.servicePhotoUrl}
                            title={appointment.title}
                            location={"Lashan's Residence"}
                            date={appointment.startDate.toDate()}
                            price={appointment.price}
                            id={appointment.id}
                            openDialog={openDialog}
                            handleClose={closeAppointmentDialog} 
                            handleOpen={openAppointmentDialog}/>
                    ))}
                </Stack>
            </onCancelContext.Provider>
        </ScrollBar>
    )
}

//Create a type for the status of the appointments
type Status = "upcoming" | "past";

//Create a centered div within a TabPanel that accepts Status as a prop and displays a message if there are no appointments
//Center the div horizontally and vertically
const NoAppointments: React.FC<{ status: Status }> = ({ status }) => {
    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
            <Typography variant="h6" color="textSecondary">
                There are no {status} appointments to display
            </Typography>
        </Box>
    )
}

const getFilteredAppointments = (appointments: AppointmentProps[]) => {
    let upcoming: any[] = [];
    let past: any[] = [];
    appointments.forEach((appointment: AppointmentProps) => {
        if (new Date(appointment.startDate.toDate()) > new Date()) {
            upcoming.push(appointment);
        } else {
            past.push(appointment);
        }
    })
    return [upcoming, past]
}


export default Appointments;
