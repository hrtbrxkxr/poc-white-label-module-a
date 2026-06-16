"use client";

import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DashboardPage } from "@/features/dashboard/page";
import { ItemListPage } from "@/features/items/page";
import { ItemDetailPage } from "@/features/items/detail-page";

interface ModuleAppProps {
  companyId: string;
  /** Path within this module, e.g. "/items/123" */
  path?: string;
}

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000 } },
});

/**
 * Single entry point exposed via Module Federation.
 *
 * The shell passes companyId and the sub-path.
 * This component does its own internal routing based on `path`.
 *
 * Module A MUST NOT import from any other module.
 * Module A CAN import from @platform/* shared packages.
 */
export default function ModuleApp({ companyId, path = "/" }: ModuleAppProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <ModuleRouter companyId={companyId} path={path} />
    </QueryClientProvider>
  );
}

function ModuleRouter({ companyId, path }: { companyId: string; path: string }) {
  const segments = path.replace(/^\//, "").split("/").filter(Boolean);
  const [section, ...rest] = segments;

  if (!section || section === "dashboard") {
    return <DashboardPage companyId={companyId} />;
  }

  if (section === "items") {
    const id = rest[0];
    if (id) return <ItemDetailPage companyId={companyId} itemId={id} />;
    return <ItemListPage companyId={companyId} />;
  }

  return (
    <div className="flex h-40 items-center justify-center text-gray-400">
      Page not found in Module A
    </div>
  );
}
