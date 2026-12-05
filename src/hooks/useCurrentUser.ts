import { Auth } from "firebase/auth";
import { collection, query, where, onSnapshot, DocumentData } from "firebase/firestore";
import { useState, useEffect, useMemo } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { db } from "../App";

const useCurrentUser = (auth: Auth) => {
  const [user, authLoading] = useAuthState(auth);
  const [profile, setProfile] = useState<{
    uid: string;
    data: DocumentData | null;
  } | null>(null);

  useEffect(() => {
    setProfile(null);
    if (!user) return;

    let active = true;
    const q = query(
      collection(db, "users"),
      where("userId", "==", user.uid)
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (active) {
          setProfile({ uid: user.uid, data: snapshot.docs[0]?.data() ?? null });
        }
      },
      (error) => {
        console.error("Unable to retrieve the current user profile:", error);
        if (active) {
          setProfile({ uid: user.uid, data: null });
        }
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [user]);

  const currentUser = useMemo(() => {
    if (!user) return null;

    const [firstName = "", ...lastName] = (user.displayName || "").split(" ");
    return {
      ...user,
      firstName,
      lastName: lastName.join(" "),
      emailAddress: user.email || "",
      phoneNumber: user.phoneNumber || "",
      photoUrl: user.photoURL || "",
      ...(profile?.uid === user.uid ? profile.data : {}),
      // Firebase Auth determines the session and verification status.
      uid: user.uid,
      userId: user.uid,
      isEmailVerified: user.emailVerified,
    };
  }, [user, profile]);

  const loading = authLoading || (!!user && profile?.uid !== user.uid);
  return [currentUser, loading] as const;
};

export default useCurrentUser;
