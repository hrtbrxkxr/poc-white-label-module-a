/**
 * Module A BFF Service Layer
 *
 * Aggregates calls to upstream backend services.
 * Maps backend DTOs to frontend-friendly shapes.
 *
 * Module A BFF MUST NOT call Module B BFF or Module C BFF.
 * All upstream calls go directly to backend services.
 */
import { createHttpClient } from "@platform/bff-core";
import type { CreateItemInput, ListItemsQuery } from "./validators";

const MODULE_A_BACKEND_URL =
  process.env["MODULE_A_BACKEND_URL"] ?? "http://localhost:5001";

export interface ItemDTO {
  id: string;
  name: string;
  description: string;
  status: "active" | "inactive";
  value: number;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalItems: number;
  activeItems: number;
  lastUpdated: string;
}

export function createModuleAService(accessToken: string) {
  const http = createHttpClient(MODULE_A_BACKEND_URL, {
    Authorization: `Bearer ${accessToken}`,
  });

  return {
    async listItems(query: ListItemsQuery): Promise<ItemDTO[]> {
      const params = new URLSearchParams({
        companyId: query.companyId,
        limit: String(query.limit),
        offset: String(query.offset),
        ...(query.status ? { status: query.status } : {}),
      });
      return http.get<ItemDTO[]>(`/items?${params}`);
    },

    async getItem(id: string, companyId: string): Promise<ItemDTO> {
      return http.get<ItemDTO>(`/items/${id}?companyId=${companyId}`);
    },

    async createItem(input: CreateItemInput): Promise<ItemDTO> {
      return http.post<ItemDTO>("/items", input);
    },

    async getDashboardStats(companyId: string): Promise<DashboardStats> {
      return http.get<DashboardStats>(`/dashboard/stats?companyId=${companyId}`);
    },
  };
}
