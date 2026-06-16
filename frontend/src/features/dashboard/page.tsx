"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Table } from "@platform/shared-ui";
import type { Column } from "@platform/shared-ui";
import { formatDate, formatNumber } from "@platform/shared-utils";

interface DashboardStats {
  totalItems: number;
  activeItems: number;
  lastUpdated: string;
}

interface RecentItem {
  id: string;
  name: string;
  status: "active" | "inactive";
  value: number;
  createdAt: string;
}

async function fetchDashboardStats(companyId: string): Promise<DashboardStats> {
  const res = await fetch(`/api/module-a/dashboard/stats?companyId=${companyId}`);
  if (!res.ok) throw new Error("Failed to fetch dashboard stats");
  return res.json() as Promise<DashboardStats>;
}

async function fetchRecentItems(companyId: string): Promise<RecentItem[]> {
  const res = await fetch(`/api/module-a/items?companyId=${companyId}&limit=5`);
  if (!res.ok) throw new Error("Failed to fetch items");
  return res.json() as Promise<RecentItem[]>;
}

const columns: Column<RecentItem>[] = [
  { key: "name", header: "Name", cell: (row) => row.name },
  {
    key: "status",
    header: "Status",
    cell: (row) => (
      <span
        className={[
          "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
          row.status === "active"
            ? "bg-green-100 text-green-700"
            : "bg-gray-100 text-gray-500",
        ].join(" ")}
      >
        {row.status}
      </span>
    ),
    align: "center",
    width: "100px",
  },
  {
    key: "value",
    header: "Value",
    cell: (row) => formatNumber(row.value),
    align: "right",
  },
  {
    key: "createdAt",
    header: "Created",
    cell: (row) => formatDate(row.createdAt),
  },
];

export function DashboardPage({ companyId }: { companyId: string }) {
  const statsQuery = useQuery({
    queryKey: ["module-a", "dashboard-stats", companyId],
    queryFn: () => fetchDashboardStats(companyId),
  });

  const itemsQuery = useQuery({
    queryKey: ["module-a", "recent-items", companyId],
    queryFn: () => fetchRecentItems(companyId),
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Module A — Dashboard</h1>

      {/* Stats cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Items"
          value={statsQuery.data ? formatNumber(statsQuery.data.totalItems) : "—"}
          loading={statsQuery.isLoading}
        />
        <StatCard
          label="Active"
          value={statsQuery.data ? formatNumber(statsQuery.data.activeItems) : "—"}
          loading={statsQuery.isLoading}
        />
        <StatCard
          label="Last Updated"
          value={statsQuery.data ? formatDate(statsQuery.data.lastUpdated) : "—"}
          loading={statsQuery.isLoading}
        />
      </div>

      {/* Recent items table */}
      <section>
        <h2 className="mb-3 text-lg font-semibold">Recent Items</h2>
        <Table
          columns={columns}
          data={itemsQuery.data ?? []}
          keyExtractor={(row) => row.id}
          loading={itemsQuery.isLoading}
          striped
        />
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  loading,
}: {
  label: string;
  value: string;
  loading: boolean;
}) {
  return (
    <div className="rounded-[var(--radius)] border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      {loading ? (
        <div className="mt-1 h-7 w-20 animate-pulse rounded bg-gray-200" />
      ) : (
        <p className="mt-1 text-2xl font-bold text-[var(--color-primary)]">{value}</p>
      )}
    </div>
  );
}
