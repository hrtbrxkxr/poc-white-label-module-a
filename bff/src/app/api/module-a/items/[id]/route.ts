import { type NextRequest, NextResponse } from "next/server";
import { extractBearerToken, validateToken } from "@platform/auth-sdk/server";
import { createErrorResponse, loggingMiddleware, errorMiddleware, compose } from "@platform/bff-core";
import { createModuleAService } from "@/lib/service";
import { ItemIdSchema } from "@/lib/validators";

const middleware = compose(loggingMiddleware, errorMiddleware);

async function handleGET(
  req: NextRequest,
  params: { id: string }
): Promise<NextResponse> {
  const token = extractBearerToken(req.headers.get("Authorization"));
  validateToken(token);

  const { id } = ItemIdSchema.parse(params);
  const url = new URL(req.url);
  const companyId = url.searchParams.get("companyId") ?? "";

  const service = createModuleAService(token);
  const item = await service.getItem(id, companyId);
  return NextResponse.json(item);
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  const resolvedParams = await params;
  return middleware(req, async (r) =>
    handleGET(r as NextRequest, resolvedParams)
  ).catch(createErrorResponse);
}
