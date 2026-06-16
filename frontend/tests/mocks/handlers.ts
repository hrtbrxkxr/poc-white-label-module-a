/**
 * MSW-style mock handlers for Module A API.
 * Used in integration tests to intercept fetch calls.
 */

export const mockItems = [
  {
    id: "550e8400-e29b-41d4-a716-446655440000",
    name: "Test Item A",
    description: "A test item",
    status: "active" as const,
    value: 1000,
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-02T00:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440001",
    name: "Test Item B",
    description: "Another test item",
    status: "inactive" as const,
    value: 500,
    createdAt: "2026-01-03T00:00:00Z",
    updatedAt: "2026-01-03T00:00:00Z",
  },
];

export const mockDashboardStats = {
  totalItems: 2,
  activeItems: 1,
  lastUpdated: "2026-01-03T00:00:00Z",
};

export function setupFetchMock() {
  return vi.spyOn(globalThis, "fetch").mockImplementation((url) => {
    const urlStr = String(url);

    if (urlStr.includes("/api/module-a/dashboard/stats")) {
      return Promise.resolve(
        new Response(JSON.stringify(mockDashboardStats), {
          headers: { "Content-Type": "application/json" },
        })
      );
    }

    if (urlStr.match(/\/api\/module-a\/items\/[\w-]+/)) {
      const id = urlStr.split("/").at(-1)?.split("?")[0];
      const item = mockItems.find((i) => i.id === id);
      return Promise.resolve(
        new Response(JSON.stringify(item ?? null), {
          status: item ? 200 : 404,
          headers: { "Content-Type": "application/json" },
        })
      );
    }

    if (urlStr.includes("/api/module-a/items")) {
      return Promise.resolve(
        new Response(JSON.stringify(mockItems), {
          headers: { "Content-Type": "application/json" },
        })
      );
    }

    return Promise.reject(new Error(`Unhandled fetch: ${urlStr}`));
  });
}
