import { getDocs, where } from "firebase/firestore";
import { getAvailableTimes } from "./index";

jest.mock("../App", () => ({ db: {} }));
jest.mock("firebase/firestore", () => ({
    collection: jest.fn(),
    query: jest.fn(),
    where: jest.fn(),
    getDocs: jest.fn(),
}));

const date = new Date(2026, 11, 6, 12, 17, 25, 100);
const timestamp = (hour: number, minute = 0) => ({
    toDate: () => new Date(2026, 11, 6, hour, minute),
});

beforeEach(() => jest.clearAllMocks());

const mockAppointments = (appointments: object[], startTime = 9, endTime = 12) => {
    (getDocs as jest.Mock)
        .mockResolvedValueOnce({ docs: [{ data: () => ({ start_time: startTime, end_time: endTime }) }] })
        .mockResolvedValueOnce({ docs: appointments.map((appointment) => ({ data: () => appointment })) });
};

test("excludes occupied intervals while keeping their end times available", async () => {
    mockAppointments([
        { startDate: timestamp(9, 30), endDate: timestamp(10, 30) },
        { startDate: timestamp(11) },
    ]);
    const available = await getAvailableTimes(date);
    expect(available.map((slot) => slot.time_slot)).toEqual(["9:00 am", "10:30 am", "11:30 am"]);
    expect(where).toHaveBeenCalledWith("startDate", ">=", new Date(2026, 11, 6));
    expect(where).toHaveBeenCalledWith("startDate", "<", new Date(2026, 11, 7));
    expect(available[0].actual_time).toEqual(new Date(2026, 11, 6, 9));
});

test.each([0, 25])("blocks 5:30–6:30 but permits 6:30 with %i stored seconds", async (seconds) => {
    mockAppointments([{
        startDate: { toDate: () => new Date(2026, 11, 6, 17, 30, seconds) },
        endDate: { toDate: () => new Date(2026, 11, 6, 18, 30, seconds) },
    }], 17, 19);

    const available = await getAvailableTimes(date);
    expect(available.map((slot) => slot.time_slot)).toEqual(["5:00 pm", "6:30 pm"]);
});

test("returns every slot when the selected day has no appointments", async () => {
    mockAppointments([]);
    const available = await getAvailableTimes(date);
    expect(available.map((slot) => slot.time_slot)).toEqual([
        "9:00 am", "9:30 am", "10:00 am", "10:30 am", "11:00 am", "11:30 am",
    ]);
});
