import { z } from "zod";

export const CreateItemSchema = z.object({
  companyId: z.string().min(1),
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  value: z.number().min(0),
});

export const ItemIdSchema = z.object({
  id: z.string().uuid("Item ID must be a valid UUID"),
});

export const ListItemsQuerySchema = z.object({
  companyId: z.string().min(1),
  limit: z.coerce.number().min(1).max(100).optional().default(20),
  offset: z.coerce.number().min(0).optional().default(0),
  status: z.enum(["active", "inactive"]).optional(),
});

export type CreateItemInput = z.infer<typeof CreateItemSchema>;
export type ListItemsQuery = z.infer<typeof ListItemsQuerySchema>;
