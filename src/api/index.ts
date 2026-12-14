import moment from "moment";
import {collection, getDocs, query, where} from "firebase/firestore";
import {db} from "../App";


// export const getAvailableTimes = async (date: any) => {
//     const { data: StoreHours, error } = await supabase
//         .from('StoreHours')
//         .select('*')
    
//     if (error) return [];

//     const selected_day = StoreHours?.find((sh) => sh?.day_index === moment(date).day())

//     let start = moment(date).hour(selected_day?.start_time).minute(0);
//     let avail_times = []

//     while (start < moment(date).hour(selected_day?.end_time).minute(0)) {
//         avail_times.push(start.toDate());
//         start = moment(start).add(30, 'm')
//     }

//     return avail_times.map((time) => {
//         return {time_slot: moment(time).format('h:mm a'), actual_time: time}
//     });
    
// }

const getFilledTimeSlots = async (date: any) => {
    const dayStart = moment(date).startOf("day");
    const nextDay = dayStart.clone().add(1, "day");
    const appointmentsQuery = query(
        collection(db, "appointments"),
        where("startDate", ">=", dayStart.toDate()),
        where("startDate", "<", nextDay.toDate())
    );
    const appointmentsSnapshot = await getDocs(appointmentsQuery);

    return appointmentsSnapshot.docs.map((appointment) => appointment.data());
};

export const getAvailableTimes = async (date: any) => {
    const q = query(collection(db, "store_hours"), where("day_index", "==", moment(date).day()));
    const storeHoursSnapshot = await getDocs(q);
    const selected_day = storeHoursSnapshot.docs[0]?.data();
    const filledTimeSlots = await getFilledTimeSlots(date);
    console.log("Filled Time Slots:", filledTimeSlots);

    let start = moment(date).hour(selected_day?.start_time).minute(0).second(0).millisecond(0);
    const end = moment(date).hour(selected_day?.end_time).minute(0).second(0).millisecond(0);
    let avail_times = []

    while (start < end) {
        avail_times.push(start.toDate());
        start = moment(start).add(30, 'm')
    }

    return avail_times.filter((time) => {
        const slotTime = time.getTime();
        return !filledTimeSlots.some((appointment) => {
            // Slots are displayed to the minute; stored seconds must not shift boundaries.
            const appointmentStart = moment(appointment.startDate.toDate()).startOf("minute").valueOf();
            const appointmentEnd = appointment.endDate
                ? moment(appointment.endDate.toDate()).startOf("minute").valueOf()
                : undefined;
            return appointmentEnd === undefined
                ? slotTime === appointmentStart
                : slotTime >= appointmentStart && slotTime < appointmentEnd;
        });
    }).map((time) => {
        return {time_slot: moment(time).format('h:mm a'), actual_time: time}
    });
    
}
