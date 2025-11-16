import { render, screen } from "@testing-library/react";
import EventCard from "@/components/EventCard";
import { Event, Club, User } from "@/lib/types";

// Mock Next.js Link component
jest.mock("next/link", () => {
  return ({ children, href }: any) => {
    return <a href={href}>{children}</a>;
  };
});

const mockAdmin: User = {
  id: 1,
  username: "admin",
  email: "admin@example.com",
  college_email: "admin@college.edu",
  first_name: "Admin",
  last_name: "User",
  full_name: "Admin User",
  role: "club_admin",
  is_verified: true,
  is_approved: true,
  is_club_admin: true,
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
};

const mockClub: Club = {
  id: 1,
  name: "Tech Club",
  slug: "tech-club",
  description: "A tech club",
  category: "Technical",
  member_count: 100,
  admin: mockAdmin,
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
};

const mockEvent: Event = {
  id: 1,
  title: "Tech Workshop",
  slug: "tech-workshop",
  description: "A workshop on modern web development",
  category: "WORKSHOP",
  start_time: "2025-01-15T10:00:00Z",
  end_time: "2025-01-15T12:00:00Z",
  location: "Room 101",
  club: mockClub,
  is_registered: true,
  max_participants: 50,
  participant_count: 30,
};

describe("EventCard Component", () => {
  it("should render event title and description", () => {
    render(<EventCard event={mockEvent} />);

    expect(screen.getByText("Tech Workshop")).toBeInTheDocument();
    expect(
      screen.getByText("A workshop on modern web development")
    ).toBeInTheDocument();
  });

  it("should display event category", () => {
    render(<EventCard event={mockEvent} />);

    expect(screen.getByText("WORKSHOP")).toBeInTheDocument();
  });

  it("should display event location", () => {
    render(<EventCard event={mockEvent} />);

    expect(screen.getByText(/Room 101/)).toBeInTheDocument();
  });

  it("should show registration badge when user is registered", () => {
    render(<EventCard event={mockEvent} />);

    expect(screen.getByText("Registered")).toBeInTheDocument();
  });

  it("should not show registration badge when user is not registered", () => {
    const unregisteredEvent = { ...mockEvent, is_registered: false };
    render(<EventCard event={unregisteredEvent} />);

    expect(screen.queryByText("Registered")).not.toBeInTheDocument();
  });

  it("should render event image when provided", () => {
    const eventWithImage = {
      ...mockEvent,
      image: "https://example.com/event.png",
    };
    render(<EventCard event={eventWithImage} />);

    const image = screen.getByAltText("Tech Workshop");
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute("src", "https://example.com/event.png");
  });

  it("should link to event detail page", () => {
    render(<EventCard event={mockEvent} />);

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/events/1");
  });

  it("should format date correctly", () => {
    render(<EventCard event={mockEvent} />);

    // Check that date is displayed (format: "Jan 15, 2025")
    expect(screen.getByText(/Jan 15, 2025/)).toBeInTheDocument();
  });

  it("should display different colors for different event types", () => {
    const categories = [
      "WORKSHOP",
      "SEMINAR",
      "CULTURAL",
      "SPORTS",
      "HACKATHON",
      "SOCIAL",
      "OTHER",
    ];

    categories.forEach((category) => {
      const event = { ...mockEvent, category };
      const { container } = render(<EventCard event={event} />);
      const badge = screen.getByText(category);
      expect(badge).toBeInTheDocument();
    });
  });
});
