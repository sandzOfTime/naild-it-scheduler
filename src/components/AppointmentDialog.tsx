import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import AppointmentModal from "./AppointmentModal";
import moment from "moment";

import { onCancelContext } from "../context/onCancelContext";
import { useContext } from "react";

type AppointmentDialogProps = {
    openDialog: boolean;
    handleClose: () => void;
    confirmAction?: () => void;
    confirmActionText: string;
    prompt: string;
    appointment: any;

  };
  
  
  const AppointmentDialog: React.FC<AppointmentDialogProps> = ({openDialog, handleClose, confirmAction, confirmActionText, prompt, appointment}) => {
    const handleCancel = useContext(onCancelContext);

    return <>
          <Dialog open={openDialog} onClose={handleClose} maxWidth="md" fullWidth>
          <DialogTitle>Your Nail Appointment</DialogTitle>
          <DialogContent dividers>
            <AppointmentModal
              title={appointment?.title}
              price={appointment?.price}
              date={moment(appointment?.date).format("MMMM Do, YYYY")}
              time={moment(appointment?.date).format('LT')}
              prompt={prompt}
            />
          </DialogContent>
          <DialogActions>
            <Button variant="outlined" onClick={handleClose}>Keep it</Button>
            {!confirmAction ? <Button variant="contained" color="error" onClick={() => handleCancel(appointment)}>{confirmActionText}</Button> :
            <Button variant="contained" color="error" onClick={confirmAction}>{confirmActionText}</Button>}
          </DialogActions>
        </Dialog>
    </>;
  }

  export default AppointmentDialog;