import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ToastProvider } from "@platform/shared-ui";
import { ItemListPage } from "@/features/items/page";
import { setupFetchMock, mockItems } from "../mocks/handlers";

function wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return (
    <QueryClientProvider client={qc}>
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  );
}

describe("ItemListPage — integration", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    setupFetchMock();
  });

  it("renders items from API", async () => {
    render(<ItemListPage companyId="company-a" />, { wrapper });

    await waitFor(() => {
      expect(screen.getByText(mockItems[0]!.name)).toBeInTheDocument();
    });
    expect(screen.getByText(mockItems[1]!.name)).toBeInTheDocument();
  });

  it("opens create modal on button click", async () => {
    const user = userEvent.setup();
    render(<ItemListPage companyId="company-a" />, { wrapper });

    await user.click(screen.getByText("+ New Item"));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
  });
});
