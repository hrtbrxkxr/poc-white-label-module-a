"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@platform/shared-ui";
import { formatDate, formatNumber } from "@platform/shared-utils";

interface Item {
  id: string;
  name: string;
  description: string;
  status: "active" | "inactive";
  value: number;
  createdAt: string;
  updatedAt: string;
}

export function ItemDetailPage({
  companyId,
  itemId,
}: {
  companyId: string;
  itemId: string;
}) {
  const query = useQuery({
    queryKey: ["module-a", "item", companyId, itemId],
    queryFn: async () => {
      const res = await fetch(`/api/module-a/items/${itemId}?companyId=${companyId}`);
      if (!res.ok) throw new Error("Item not found");
      return res.json() as Promise<Item>;
    },
  });

  if (query.isLoading) {
    return <div className="animate-pulse h-32 rounded bg-gray-100" />;
  }

  if (query.isError) {
    return (
      <div className="rounded-[var(--radius)] bg-red-50 p-6 text-center text-red-600">
        Item not found
      </div>
    );
  }

  const item = query.data!;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{item.name}</h1>
        <Button variant="ghost" onClick={() => window.history.back()}>
          ← Back
        </Button>
      </div>

      <div className="rounded-[var(--radius)] border border-gray-200 bg-white p-6 shadow-sm">
        <dl className="grid grid-cols-2 gap-4">
          <div>
            <dt className="text-sm text-gray-500">Status</dt>
            <dd className={item.status === "active" ? "font-medium text-green-600" : "text-gray-400"}>
              {item.status}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Value</dt>
            <dd className="font-semibold">{formatNumber(item.value)}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Created</dt>
            <dd>{formatDate(item.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Updated</dt>
            <dd>{formatDate(item.updatedAt)}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-sm text-gray-500">Description</dt>
            <dd className="mt-1">{item.description || "—"}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
