

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';


import LocationOnIcon from '@mui/icons-material/LocationOn';
import AppointmentDialog from '../AppointmentDialog';
import moment from 'moment';


type AppointmentStackProps = {
    image: string;
    title: string;
    location: string;
    date: Date;
    price: string
    id: string;
    openDialog: boolean;
    handleClose: () => void;
    handleOpen: () => void;
};

export default function AppointmentStack({ image, title, location, date, price, id, openDialog, handleClose, handleOpen }: AppointmentStackProps) {
    return (
        <Stack direction="row" alignItems="center" spacing={2}>
            <Box
                component="img"
                alt={title}
                src={image}
                sx={{ width: 48, height: 48, borderRadius: 1.5, flexShrink: 0 }}
            />

            <Box sx={{ minWidth: 240, flexGrow: 1 }}>
                <Link color="inherit" variant="subtitle2" underline="hover" noWrap>
                    {title}
                </Link>

                <Typography variant="body2" sx={{ color: 'text.secondary' }} noWrap>
                    {moment(date).calendar()}
                </Typography>
            </Box>

            <Typography variant="body2" sx={{ pr: 2, color: 'text.secondary' }} noWrap>
                <LocationOnIcon fontSize="inherit" color='primary' />
                {location}
            </Typography>
            {date > new Date() && <Stack direction="row" spacing={2} sx={{ pr: 3, flexShrink: 0 }}>
                <Button size='small' variant="contained" color="error" onClick={handleOpen}>
                    Cancel
                </Button>
            </Stack>}
            <AppointmentDialog
                openDialog={openDialog}
                handleClose={handleClose}
                confirmActionText="Cancel this appointment"
                prompt="Would you like to cancel this appointment?"
                appointment={{ title, location, date, price, id }}
            />
        </Stack>
    );
}

