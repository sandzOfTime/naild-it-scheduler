import React, { useState, useEffect } from "react";
import { green, red } from "@mui/material/colors";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import { useNavigate } from "react-router-dom";
import { doc, updateDoc } from "firebase/firestore";

import MessageBlock from "../components/MessageBlock";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "../App";
import { applyActionCode } from "firebase/auth";
import Loader from "../components/Loader";



type Props = {
  actionCode: string | null;
};

const VerifyEmail: React.FC<Props> = ({ actionCode }) => {
  let navigate = useNavigate();
  const [emailVerified, setemailVerified] = useState(false);
  const [user] = useAuthState(auth);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const confirmEmail = async () => {
      try {
        await applyActionCode(auth, actionCode!);


        //Refresh user
        await user?.reload()

        console.log(user);

        if (user?.emailVerified) {
          const userRef = doc(db, "users", `${user?.uid}`);
          await updateDoc(userRef, { isEmailVerified: true });
          setemailVerified(true);
          setLoading(false);
        }

      } catch (error) {
        console.error(error);
      }

    };

    confirmEmail().catch((error) => {
      console.error(error);
    });
  }, [actionCode, user]);

  if (loading) return <Loader loading={loading} />;

  return (
    <>
      {emailVerified ? (
        <MessageBlock
          color={green[500]}
          heading="Success"
          message="Your email has been verified! You can now book an appointment"
          showButton={true}
          buttonName="Go to Services"
          onClick={() => {
            navigate("/");
          }}
        >
          <CheckCircleIcon />
        </MessageBlock>
      ) : (
        <MessageBlock
          color={red[500]}
          heading="Error"
          message="There was a problem with verifying your email. Please try signing up again."
          showButton={true}
          buttonName="Return to Home"
          onClick={() => {
            navigate("/");
          }}
        >
          <ErrorIcon />
        </MessageBlock>
      )}
    </>
  );
};

export default VerifyEmail;
