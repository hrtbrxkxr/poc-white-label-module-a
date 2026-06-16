import { type NextRequest, NextResponse } from "next/server";
import { extractBearerToken, validateToken } from "@platform/auth-sdk/server";
import { createErrorResponse, loggingMiddleware, errorMiddleware, compose } from "@platform/bff-core";
import { createModuleAService } from "@/lib/service";
import { z } from "zod";

const middleware = compose(loggingMiddleware, errorMiddleware);

const QuerySchema = z.object({ companyId: z.string().min(1) });

async function handleGET(req: NextRequest): Promise<NextResponse> {
  const token = extractBearerToken(req.headers.get("Authorization"));
  validateToken(token);

  const url = new URL(req.url);
  const { companyId } = QuerySchema.parse({ companyId: url.searchParams.get("companyId") });

  const service = createModuleAService(token);
  const stats = await service.getDashboardStats(companyId);
  return NextResponse.json(stats);
}

export async function GET(req: NextRequest): Promise<Response> {
  return middleware(req, async (r) => handleGET(r as NextRequest)).catch(createErrorResponse);
}
