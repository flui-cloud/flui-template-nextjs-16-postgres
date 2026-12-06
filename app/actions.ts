'use server';

import { revalidatePath } from 'next/cache';
import { createItemSchema } from '@/lib/item-input';
import { itemStore } from '@/lib/store';

export async function addItem(form: FormData): Promise<void> {
  const parsed = createItemSchema.safeParse({
    name: form.get('name'),
    description: form.get('description'),
  });
  if (!parsed.success) return;
  await itemStore.create(parsed.data.name, parsed.data.description);
  revalidatePath('/');
}

export async function removeItem(form: FormData): Promise<void> {
  const id = form.get('id');
  if (typeof id !== 'string') return;
  await itemStore.delete(id);
  revalidatePath('/');
}
