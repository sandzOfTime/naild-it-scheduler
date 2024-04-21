import { auth } from "../App";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../App";



export const getCurrentUser = async (): Promise<any | null> => {
    try {
        const userRef = doc(db, "users", `${auth?.currentUser?.uid}`);
        const userSnapshot = await getDoc(userRef);
        if (userSnapshot.exists()) {
            return userSnapshot.data();
        }
    } catch (error) {
        console.error(error);
        return null;
    }
}