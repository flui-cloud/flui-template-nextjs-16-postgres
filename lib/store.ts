import { ready } from '@/lib/db';

export interface Item {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

interface ItemRow {
  id: string;
  name: string;
  description: string;
  created_at: Date;
}

const COLUMNS = 'id::text AS id, name, description, created_at';

function toItem(row: ItemRow): Item {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    createdAt: row.created_at.toISOString(),
  };
}

function isId(id: string): boolean {
  return /^\d{1,18}$/.test(id);
}

export const itemStore = {
  async list(): Promise<Item[]> {
    const db = await ready();
    const { rows } = await db.query<ItemRow>(
      `SELECT ${COLUMNS} FROM items ORDER BY created_at DESC, id DESC LIMIT 100`,
    );
    return rows.map(toItem);
  },

  async get(id: string): Promise<Item | undefined> {
    if (!isId(id)) return undefined;
    const db = await ready();
    const { rows } = await db.query<ItemRow>(`SELECT ${COLUMNS} FROM items WHERE id = $1`, [id]);
    return rows[0] ? toItem(rows[0]) : undefined;
  },

  async create(name: string, description: string): Promise<Item> {
    const db = await ready();
    const { rows } = await db.query<ItemRow>(
      `INSERT INTO items (name, description) VALUES ($1, $2) RETURNING ${COLUMNS}`,
      [name, description],
    );
    return toItem(rows[0]);
  },

  async delete(id: string): Promise<boolean> {
    if (!isId(id)) return false;
    const db = await ready();
    const { rowCount } = await db.query('DELETE FROM items WHERE id = $1', [id]);
    return (rowCount ?? 0) > 0;
  },

  async count(): Promise<number> {
    const db = await ready();
    const { rows } = await db.query<{ count: string }>('SELECT count(*)::text AS count FROM items');
    return Number(rows[0].count);
  },
};
