import { render, screen, fireEvent } from "@testing-library/react";
import Header from "@/components/Header";
import { auth } from "@/lib/auth";

// Mock next/link
jest.mock("next/link", () => {
  return ({ children, href }: any) => {
    return <a href={href}>{children}</a>;
  };
});

// Mock next/navigation
jest.mock("next/navigation", () => ({
  usePathname: jest.fn(() => "/"),
}));

// Mock auth module
jest.mock("@/lib/auth");
const mockedAuth = auth as jest.Mocked<typeof auth>;

describe("Header Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should render logo and brand name", () => {
    mockedAuth.getCurrentUser.mockReturnValue(null);

    render(<Header />);

    expect(screen.getByText("Campus Portal")).toBeInTheDocument();
  });

  it("should render main navigation links", () => {
    mockedAuth.getCurrentUser.mockReturnValue(null);

    render(<Header />);

    expect(screen.getByText("Events")).toBeInTheDocument();
    expect(screen.getByText("Clubs")).toBeInTheDocument();
  });

  it("should show login and signup links when user is not authenticated", () => {
    mockedAuth.getCurrentUser.mockReturnValue(null);

    render(<Header />);

    const links = screen.getAllByRole("link");
    const loginLink = links.find(
      (link) => link.getAttribute("href") === "/login"
    );
    const signupLink = links.find(
      (link) => link.getAttribute("href") === "/signup"
    );

    expect(loginLink).toBeDefined();
    expect(signupLink).toBeDefined();
  });

  it("should show dashboard link when user is authenticated", () => {
    mockedAuth.getCurrentUser.mockReturnValue({
      id: 1,
      username: "testuser",
      email: "test@example.com",
      college_email: "test@college.edu",
      first_name: "Test",
      last_name: "User",
      full_name: "Test User",
      role: "student",
      is_verified: true,
      is_approved: true,
      is_club_admin: false,
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
    });

    render(<Header />);

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
  });

  it("should show admin link for club admin users", () => {
    mockedAuth.getCurrentUser.mockReturnValue({
      id: 1,
      username: "clubadmin",
      email: "admin@example.com",
      college_email: "admin@college.edu",
      first_name: "Club",
      last_name: "Admin",
      full_name: "Club Admin",
      role: "club_admin",
      is_verified: true,
      is_approved: true,
      is_club_admin: true,
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
    });

    render(<Header />);

    expect(screen.getByText("Admin")).toBeInTheDocument();
  });

  it("should show admin link for super admin users", () => {
    mockedAuth.getCurrentUser.mockReturnValue({
      id: 1,
      username: "superadmin",
      email: "super@example.com",
      college_email: "super@college.edu",
      first_name: "Super",
      last_name: "Admin",
      full_name: "Super Admin",
      role: "super_admin",
      is_verified: true,
      is_approved: true,
      is_club_admin: false,
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
    });

    render(<Header />);

    expect(screen.getByText("Admin")).toBeInTheDocument();
  });

  it("should not show admin link for regular students", () => {
    mockedAuth.getCurrentUser.mockReturnValue({
      id: 1,
      username: "student",
      email: "student@example.com",
      college_email: "student@college.edu",
      first_name: "Student",
      last_name: "User",
      full_name: "Student User",
      role: "student",
      is_verified: true,
      is_approved: true,
      is_club_admin: false,
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
    });

    render(<Header />);

    expect(screen.queryByText("Admin")).not.toBeInTheDocument();
  });
});
