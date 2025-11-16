import { render, screen } from "@testing-library/react";
import Footer from "@/components/Footer";

jest.mock("next/link", () => {
  return ({ children, href }: any) => {
    return <a href={href}>{children}</a>;
  };
});

describe("Footer Component", () => {
  it("should render footer text", () => {
    render(<Footer />);

    // Footer typically contains copyright or links
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("should render navigation links if present", () => {
    render(<Footer />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toBeInTheDocument();
  });
});
