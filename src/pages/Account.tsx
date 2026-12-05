import { Box, Container, Grid, Typography } from "@mui/material";
import AccountPhoto from "../components/AccountPhoto";
import AccountProfileDetails from "../components/AccountProfileDetails";
import CustomAlert from "../components/CustomAlert";

import { auth } from "../App";

import Loader from "../components/Loader";
import useCurrentUser from "../hooks/useCurrentUser";


//Firebase hooks
import { useUpdateProfile } from "react-firebase-hooks/auth";
import { useUploadFile } from "react-firebase-hooks/storage"
import { useEffect, useState } from "react";

import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../App";

import _ from "lodash";

type AccountDetails = {
  firstName: string;
  lastName: string;
  email: string;
  phoneNum: string;
}


const Account = () => {
  const [currentUser, loading] = useCurrentUser(auth);
  const [uploadFile, uploading, , uploadError] = useUploadFile();
  const [updateProfile, updating, updateError] = useUpdateProfile(auth);
  const [photoUploaded, setPhotoUploaded] = useState<boolean>(false)
  const [isPhotoError, setIsPhotoError] = useState<boolean>(!!uploadError || !!updateError);



  const emptyDetails = {
    firstName: "",
    lastName: "",
    email: "",
    phoneNum: "",
  };

  //Account details state
  const [open, setOpen] = useState<boolean>(false);
  const [details, setDetails] = useState<AccountDetails>(emptyDetails);
  const [originalDetails, setOriginalDetails] = useState<AccountDetails>(emptyDetails)
  const [isDetailsChanged, setIsDetailsChanged] = useState<boolean>(false);
  const [isPhoneChangeError, setIsPhoneChangeError] = useState<boolean>(false)
  const [saving, setSaving] = useState<boolean>(false);
  const [savingError, setSavingError] = useState<boolean>(false);

  const handleDetailsChange = (event: { target: { name: any; value: any } }) => {
    const newDetails = { ...details, [event.target.name]: event.target.value };

    setIsDetailsChanged(!_.isEqual(newDetails, originalDetails));

    setDetails({
      ...details,
      [event.target.name]: event.target.value,
    });
  };

  const openSucessModal = () => {
    setPhotoUploaded(true);
  }

  const saveDetails = async () => {
    if (!currentUser) return;
    setSaving(true);

    //Check if phone number is valid
    const phoneNum = details.phoneNum;
    const phoneNumRegex = /^[1-9]([\\s-]?\d){3,6}$/;
    if (!phoneNumRegex.test(phoneNum)) {
      setIsPhoneChangeError(true);
      setSaving(false);
      return;
    }


    try {
      const userRef = doc(db, "users", currentUser.userId);
      await updateDoc(userRef, {
        firstName: details.firstName,
        lastName: details.lastName,
        phoneNumber: details.phoneNum,
        emailAddress: details.email,
        lastUpdated: serverTimestamp()
      });
      setOpen(true);
    } catch (error) {
      console.error(error);
      setSavingError(true);
    }
    setSaving(false);
  }

  useEffect(() => {
    console.log(currentUser)
    if (currentUser) {
      const currentUserDetails = {
        firstName: currentUser?.firstName,
        lastName: currentUser?.lastName,
        email: currentUser?.emailAddress,
        phoneNum: currentUser?.phoneNumber
      };

      setDetails(currentUserDetails);
      setOriginalDetails(currentUserDetails);
    }

  }, [currentUser])


  return (
    <>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          py: 8,
          mt: 10,
        }}
      >
        {currentUser ? (
          <Container maxWidth="lg">
            <Typography sx={{ mb: 3 }} variant="h4">
              My Account
            </Typography>
            <Grid container spacing={3}>
              <Grid item lg={4} md={6} xs={12}>
                <AccountPhoto user={currentUser} uploadFile={uploadFile} updateProfile={updateProfile} openSuccessModal={openSucessModal} />
              </Grid>
              <Grid item lg={8} md={6} xs={12}>
                <AccountProfileDetails userInfo={details} isDetailsChanged={isDetailsChanged} handleDetailsChange={handleDetailsChange} isPhoneChangeError={isPhoneChangeError} saveDetails={saveDetails} />
              </Grid>
            </Grid>
            <Loader loading={uploading || updating} />
            <CustomAlert
              open={photoUploaded}
              severity="success"
              message="Profile picture has been successfully updated"
              handleClose={() => setPhotoUploaded(false)}
            />
            <CustomAlert
              open={isPhotoError}
              severity="error"
              message="There was an error with uploading your profile picture"
              handleClose={() => setIsPhotoError(false)}
            />
            <CustomAlert
              open={open}
              severity="success"
              message="Profile has been successfully updated"
              handleClose={() => setOpen(false)}
            />
            <CustomAlert
              open={savingError}
              severity="error"
              message="There was an error with saving your profile details"
              handleClose={() => setSavingError(false)}
            />
            <Loader loading={saving} />
          </Container>
        ) : (
          <Loader loading={loading && !currentUser} />
        )}
      </Box>
    </>
  );
};

export default Account;
