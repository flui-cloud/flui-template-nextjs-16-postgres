import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createItemSchema } from '@/lib/item-input';
import { itemStore } from '@/lib/store';

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({ items: await itemStore.list() });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = createItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }

  const item = await itemStore.create(parsed.data.name, parsed.data.description);
  return NextResponse.json(item, { status: 201 });
}
