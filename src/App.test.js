import { render, screen } from "@testing-library/react";
import App from "./App";

jest.mock("axios", () => ({
  create: () => ({
    interceptors: {
      request: { use: () => {} },
      response: { use: () => {} },
    },
    get: () => Promise.resolve({ data: [] }),
    post: () => Promise.resolve({ data: {} }),
    patch: () => Promise.resolve({ data: {} }),
    put: () => Promise.resolve({ data: {} }),
    delete: () => Promise.resolve({ data: {} }),
  }),
}));

jest.mock(
  "react-router-dom",
  () => ({
    Routes: ({ children }) => <div>{children}</div>,
    Route: ({ path, element }) => (path === "/" ? element : null),
    Navigate: () => null,
    Link: ({ children, to }) => <a href={to}>{children}</a>,
    useNavigate: () => () => {},
    useLocation: () => ({ pathname: "/" }),
    useSearchParams: () => [new URLSearchParams(), () => {}],
    useParams: () => ({ id: "1" }),
  }),
  { virtual: true }
);

test("renders AirBooking home page", async () => {
  render(<App />);
  expect(
    await screen.findByRole("heading", { name: /Discover the World, One Flight at a Time\./i })
  ).toBeInTheDocument();
});
