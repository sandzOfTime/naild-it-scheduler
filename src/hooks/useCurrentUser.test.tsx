import React from "react";
import { act, render, screen } from "@testing-library/react";
import { Auth, User } from "firebase/auth";
import { onSnapshot } from "firebase/firestore";
import { useAuthState } from "react-firebase-hooks/auth";
import useCurrentUser from "./useCurrentUser";

jest.mock("../App", () => ({ db: {} }));
jest.mock("react-firebase-hooks/auth", () => ({ useAuthState: jest.fn() }));
jest.mock("firebase/firestore", () => ({
  collection: jest.fn(),
  query: jest.fn(),
  where: jest.fn(),
  onSnapshot: jest.fn(),
}));

const auth = {} as Auth;
const user = { uid: "first", email: "first@example.com", emailVerified: true } as User;
let snapshotCallback: (snapshot: any) => void;
let errorCallback: (error: Error) => void;
const unsubscribe = jest.fn();

function Consumer() {
  const [currentUser, loading] = useCurrentUser(auth);
  return <div data-testid="session">{JSON.stringify({ currentUser, loading })}</div>;
}

const session = () => JSON.parse(screen.getByTestId("session").textContent!);

beforeEach(() => {
  jest.clearAllMocks();
  (useAuthState as jest.Mock).mockReturnValue([user, false]);
  (onSnapshot as jest.Mock).mockImplementation((_query, next, error) => {
    snapshotCallback = next;
    errorCallback = error;
    return unsubscribe;
  });
});

test("returns the authenticated user, then follows live profile updates", () => {
  render(<Consumer />);
  expect(session().currentUser.uid).toBe("first");
  expect(session().loading).toBe(true);
  act(() => snapshotCallback({ docs: [] }));
  expect(session().currentUser.userId).toBe("first");
  expect(session().loading).toBe(false);
  act(() => snapshotCallback({ docs: [{ data: () => ({ firstName: "Alex" }) }] }));
  expect(session().currentUser.firstName).toBe("Alex");
});

test("clears the user on sign-out and ignores late profile callbacks", () => {
  const { rerender } = render(<Consumer />);
  act(() => snapshotCallback({ docs: [{ data: () => ({ firstName: "Alex" }) }] }));
  (useAuthState as jest.Mock).mockReturnValue([null, false]);
  rerender(<Consumer />);
  expect(session()).toEqual({ currentUser: null, loading: false });
  expect(unsubscribe).toHaveBeenCalledTimes(1);
  act(() => snapshotCallback({ docs: [{ data: () => ({ firstName: "Stale" }) }] }));
  expect(session().currentUser).toBeNull();
});

test("updates on sign-in without refreshing", () => {
  (useAuthState as jest.Mock).mockReturnValue([null, false]);
  const { rerender } = render(<Consumer />);
  expect(session().currentUser).toBeNull();
  (useAuthState as jest.Mock).mockReturnValue([user, false]);
  rerender(<Consumer />);
  expect(session().currentUser.uid).toBe("first");
});

test("keeps the authenticated user and settles loading if the profile read fails", () => {
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  render(<Consumer />);
  act(() => errorCallback(new Error("Unavailable")));
  expect(session().currentUser.uid).toBe("first");
  expect(session().loading).toBe(false);
  log.mockRestore();
});
