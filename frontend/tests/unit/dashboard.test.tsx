import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DashboardPage } from "@/features/dashboard/page";

function wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

describe("DashboardPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("renders stat cards in loading state", () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(() =>
      new Promise(() => {}) // never resolves → stays loading
    );

    render(<DashboardPage companyId="company-a" />, { wrapper });

    expect(screen.getByText("Total Items")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText("Last Updated")).toBeInTheDocument();
  });

  it("renders stats from API", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation((url) => {
      if (String(url).includes("stats")) {
        return Promise.resolve(
          new Response(
            JSON.stringify({ totalItems: 42, activeItems: 30, lastUpdated: "2026-01-01T00:00:00Z" }),
            { headers: { "Content-Type": "application/json" } }
          )
        );
      }
      return Promise.resolve(
        new Response(JSON.stringify([]), { headers: { "Content-Type": "application/json" } })
      );
    });

    render(<DashboardPage companyId="company-a" />, { wrapper });

    await waitFor(() => {
      expect(screen.getByText("42")).toBeInTheDocument();
    });
    expect(screen.getByText("30")).toBeInTheDocument();
  });
});
