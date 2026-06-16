import { type NextRequest, NextResponse } from "next/server";
import { extractBearerToken, validateToken } from "@platform/auth-sdk/server";
import { createErrorResponse, loggingMiddleware, errorMiddleware, compose } from "@platform/bff-core";
import { createModuleAService } from "@/lib/service";
import { CreateItemSchema, ListItemsQuerySchema } from "@/lib/validators";

const middleware = compose(loggingMiddleware, errorMiddleware);

async function handleGET(req: NextRequest): Promise<NextResponse> {
  const token = extractBearerToken(req.headers.get("Authorization"));
  validateToken(token);

  const url = new URL(req.url);
  const query = ListItemsQuerySchema.parse({
    companyId: url.searchParams.get("companyId"),
    limit: url.searchParams.get("limit"),
    offset: url.searchParams.get("offset"),
    status: url.searchParams.get("status"),
  });

  const service = createModuleAService(token);
  const items = await service.listItems(query);
  return NextResponse.json(items);
}

async function handlePOST(req: NextRequest): Promise<NextResponse> {
  const token = extractBearerToken(req.headers.get("Authorization"));
  validateToken(token);

  const body = await req.json();
  const input = CreateItemSchema.parse(body);

  const service = createModuleAService(token);
  const item = await service.createItem(input);
  return NextResponse.json(item, { status: 201 });
}

export async function GET(req: NextRequest): Promise<Response> {
  return middleware(req, async (r) => handleGET(r as NextRequest)).catch(createErrorResponse);
}

export async function POST(req: NextRequest): Promise<Response> {
  return middleware(req, async (r) => handlePOST(r as NextRequest)).catch(createErrorResponse);
}
