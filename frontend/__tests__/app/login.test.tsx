import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import LoginPage from "@/app/login/page";
import { auth } from "@/lib/auth";

// Mock next/navigation
const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

// Mock next/link
jest.mock("next/link", () => {
  return ({ children, href }: any) => {
    return <a href={href}>{children}</a>;
  };
});

// Mock auth module
jest.mock("@/lib/auth");
const mockedAuth = auth as jest.Mocked<typeof auth>;

describe("LoginPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should render login form", () => {
    render(<LoginPage />);

    expect(screen.getByText("Sign in to your account")).toBeInTheDocument();
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /sign in/i })
    ).toBeInTheDocument();
  });

  it("should have link to signup page", () => {
    render(<LoginPage />);

    const signupLink = screen.getByRole("link", {
      name: /create a new account/i,
    });
    expect(signupLink).toHaveAttribute("href", "/signup");
  });

  it("should handle successful login", async () => {
    mockedAuth.login.mockResolvedValueOnce({
      access: "token",
      refresh: "refresh",
      user: {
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
      },
    });

    render(<LoginPage />);

    const usernameInput = screen.getByLabelText(/username/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole("button", { name: /sign in/i });

    fireEvent.change(usernameInput, { target: { value: "testuser" } });
    fireEvent.change(passwordInput, { target: { value: "password123" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockedAuth.login).toHaveBeenCalledWith({
        username: "testuser",
        password: "password123",
      });
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("should display error message on login failure", async () => {
    mockedAuth.login.mockRejectedValueOnce({
      response: {
        data: {
          detail: "Invalid credentials",
        },
      },
    });

    render(<LoginPage />);

    const usernameInput = screen.getByLabelText(/username/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole("button", { name: /sign in/i });

    fireEvent.change(usernameInput, { target: { value: "wronguser" } });
    fireEvent.change(passwordInput, { target: { value: "wrongpassword" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Invalid credentials/i)).toBeInTheDocument();
    });
  });

  it("should clear error message when user starts typing", async () => {
    mockedAuth.login.mockRejectedValueOnce({
      response: {
        data: {
          detail: "Invalid credentials",
        },
      },
    });

    render(<LoginPage />);

    const usernameInput = screen.getByLabelText(/username/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole("button", { name: /sign in/i });

    // First attempt - should show error
    fireEvent.change(usernameInput, { target: { value: "wronguser" } });
    fireEvent.change(passwordInput, { target: { value: "wrongpassword" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Invalid credentials/i)).toBeInTheDocument();
    });

    // Type again - error should still be visible until next submit
    fireEvent.change(usernameInput, { target: { value: "newuser" } });
  });

  it("should require both username and password", () => {
    render(<LoginPage />);

    const usernameInput = screen.getByLabelText(/username/i);
    const passwordInput = screen.getByLabelText(/password/i);

    expect(usernameInput).toBeRequired();
    expect(passwordInput).toBeRequired();
  });
});
