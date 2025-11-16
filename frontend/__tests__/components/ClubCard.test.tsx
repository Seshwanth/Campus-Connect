import { render, screen } from "@testing-library/react";
import ClubCard from "@/components/ClubCard";
import { Club } from "@/lib/types";

// Mock Next.js Link component
jest.mock("next/link", () => {
  return ({ children, href }: any) => {
    return <a href={href}>{children}</a>;
  };
});

const mockClub: Club = {
  id: 1,
  name: "Tech Club",
  slug: "tech-club",
  description: "A club for technology enthusiasts",
  category: "Technical",
  member_count: 150,
  is_member: true,
  admin: {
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
  },
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
  social_links: {
    instagram: "https://instagram.com/techclub",
    twitter: "https://twitter.com/techclub",
  },
};

describe("ClubCard Component", () => {
  it("should render club name and description", () => {
    render(<ClubCard club={mockClub} />);

    expect(screen.getByText("Tech Club")).toBeInTheDocument();
    expect(
      screen.getByText("A club for technology enthusiasts")
    ).toBeInTheDocument();
  });

  it("should display club category", () => {
    render(<ClubCard club={mockClub} />);

    expect(screen.getByText("Technical")).toBeInTheDocument();
  });

  it("should display member count", () => {
    render(<ClubCard club={mockClub} />);

    expect(screen.getByText("150 members")).toBeInTheDocument();
  });

  it("should show member badge when user is a member", () => {
    render(<ClubCard club={mockClub} />);

    expect(screen.getByText("Member")).toBeInTheDocument();
  });

  it("should not show member badge when user is not a member", () => {
    const nonMemberClub = { ...mockClub, is_member: false };
    render(<ClubCard club={nonMemberClub} />);

    expect(screen.queryByText("Member")).not.toBeInTheDocument();
  });

  it("should render club logo when provided", () => {
    const clubWithLogo = { ...mockClub, logo: "https://example.com/logo.png" };
    render(<ClubCard club={clubWithLogo} />);

    const logo = screen.getByAltText("Tech Club");
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveAttribute("src", "https://example.com/logo.png");
  });

  it("should render default logo when not provided", () => {
    const clubWithoutLogo = { ...mockClub, logo: undefined };
    render(<ClubCard club={clubWithoutLogo} />);

    // Should show first letter of club name
    expect(screen.getByText("T")).toBeInTheDocument();
  });

  it("should render banner image when provided", () => {
    const clubWithBanner = {
      ...mockClub,
      banner_image: "https://example.com/banner.png",
    };
    render(<ClubCard club={clubWithBanner} />);

    const banners = screen.getAllByAltText("Tech Club");
    expect(banners.length).toBeGreaterThan(0);
  });

  it("should link to club detail page", () => {
    render(<ClubCard club={mockClub} />);

    const links = screen.getAllByRole("link");
    const clubLink = links.find(
      (link) => link.getAttribute("href") === "/clubs/1"
    );
    expect(clubLink).toBeDefined();
  });

  it("should render social links when provided", () => {
    render(<ClubCard club={mockClub} />);

    // Social links are SVG icons, check by href attribute
    const links = screen.getAllByRole("link");
    const instagramLink = links.find(
      (link) => link.getAttribute("href") === "https://instagram.com/techclub"
    );
    const twitterLink = links.find(
      (link) => link.getAttribute("href") === "https://twitter.com/techclub"
    );

    expect(instagramLink).toBeDefined();
    expect(twitterLink).toBeDefined();
  });
});
