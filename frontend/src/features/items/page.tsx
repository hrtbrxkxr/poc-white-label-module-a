"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, Input, Modal, Table, useToast } from "@platform/shared-ui";
import type { Column } from "@platform/shared-ui";
import { formatDate } from "@platform/shared-utils";

interface Item {
  id: string;
  name: string;
  description: string;
  status: "active" | "inactive";
  value: number;
  createdAt: string;
}

const CreateItemSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(500).optional(),
  value: z.number({ invalid_type_error: "Must be a number" }).min(0),
});

type CreateItemForm = z.infer<typeof CreateItemSchema>;

async function fetchItems(companyId: string): Promise<Item[]> {
  const res = await fetch(`/api/module-a/items?companyId=${companyId}`);
  if (!res.ok) throw new Error("Failed to fetch items");
  return res.json() as Promise<Item[]>;
}

async function createItem(companyId: string, data: CreateItemForm): Promise<Item> {
  const res = await fetch(`/api/module-a/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, companyId }),
  });
  if (!res.ok) throw new Error("Failed to create item");
  return res.json() as Promise<Item>;
}

export function ItemListPage({ companyId }: { companyId: string }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [showCreate, setShowCreate] = useState(false);

  const itemsQuery = useQuery({
    queryKey: ["module-a", "items", companyId],
    queryFn: () => fetchItems(companyId),
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateItemForm) => createItem(companyId, data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["module-a", "items", companyId] });
      toast("Item created successfully", "success");
      setShowCreate(false);
    },
    onError: () => {
      toast("Failed to create item", "error");
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateItemForm>({ resolver: zodResolver(CreateItemSchema) });

  const columns: Column<Item>[] = [
    { key: "name", header: "Name", cell: (r) => r.name },
    { key: "description", header: "Description", cell: (r) => r.description },
    {
      key: "status",
      header: "Status",
      align: "center",
      width: "100px",
      cell: (r) => (
        <span className={r.status === "active" ? "text-green-600 font-medium" : "text-gray-400"}>
          {r.status}
        </span>
      ),
    },
    {
      key: "value",
      header: "Value",
      align: "right",
      cell: (r) => r.value.toLocaleString(),
    },
    { key: "createdAt", header: "Created", cell: (r) => formatDate(r.createdAt) },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Items</h1>
        <Button onClick={() => { setShowCreate(true); reset(); }}>
          + New Item
        </Button>
      </div>

      <Table
        columns={columns}
        data={itemsQuery.data ?? []}
        keyExtractor={(r) => r.id}
        loading={itemsQuery.isLoading}
        emptyMessage="No items yet. Create your first one."
        striped
      />

      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Create Item"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowCreate(false)}>
              Cancel
            </Button>
            <Button
              form="create-item-form"
              type="submit"
              loading={createMutation.isPending}
            >
              Create
            </Button>
          </>
        }
      >
        <form
          id="create-item-form"
          onSubmit={handleSubmit((data) => createMutation.mutate(data))}
          className="space-y-4"
        >
          <Input
            label="Name"
            required
            error={errors.name?.message}
            {...register("name")}
          />
          <Input
            label="Description"
            error={errors.description?.message}
            {...register("description")}
          />
          <Input
            label="Value"
            type="number"
            required
            error={errors.value?.message}
            {...register("value", { valueAsNumber: true })}
          />
        </form>
      </Modal>
    </div>
  );
}
