import React from "react";
import { render } from "@testing-library/react";
import { useNavigate } from "react-router-dom";
import useCurrentUser from "../hooks/useCurrentUser";
import SignIn from "./SignIn";

jest.mock("../App", () => ({ auth: {}, db: {} }));
jest.mock("../hooks/useCurrentUser", () => ({ __esModule: true, default: jest.fn() }));
jest.mock("react-firebase-hooks/auth", () => ({
  useSignInWithEmailAndPassword: () => [jest.fn(), undefined, false, undefined],
}));
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: jest.fn(),
  useLocation: () => ({ state: { from: { pathname: "/my-account" } } }),
  Link: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
jest.mock("../components/Loader", () => () => null);
jest.mock("../components/CustomAlert", () => () => null);
jest.mock("../components/ValidatedInput", () => () => null);

const navigate = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  (useNavigate as jest.Mock).mockReturnValue(navigate);
});

test("does not redirect an unverified user after the profile finishes loading", () => {
  const user = { uid: "new-user", isEmailVerified: false };
  (useCurrentUser as jest.Mock).mockReturnValue([user, true]);
  const { rerender } = render(<SignIn />);
  (useCurrentUser as jest.Mock).mockReturnValue([user, false]);
  rerender(<SignIn />);
  expect(navigate).not.toHaveBeenCalled();
});

test("redirects a verified user to the requested protected page after loading", () => {
  const user = { uid: "verified-user", isEmailVerified: true };
  (useCurrentUser as jest.Mock).mockReturnValue([user, true]);
  const { rerender } = render(<SignIn />);
  expect(navigate).not.toHaveBeenCalled();
  (useCurrentUser as jest.Mock).mockReturnValue([user, false]);
  rerender(<SignIn />);
  expect(navigate).toHaveBeenCalledWith("/my-account");
});

test("does not redirect a signed-out user", () => {
  (useCurrentUser as jest.Mock).mockReturnValue([null, false]);
  render(<SignIn />);
  expect(navigate).not.toHaveBeenCalled();
});
