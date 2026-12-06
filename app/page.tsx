import { addItem, removeItem } from '@/app/actions';
import { itemStore, type Item } from '@/lib/store';

export const dynamic = 'force-dynamic';

async function loadItems(): Promise<Item[] | null> {
  try {
    return await itemStore.list();
  } catch {
    return null;
  }
}

export default async function HomePage(): Promise<React.ReactElement> {
  const items = await loadItems();
  const appName = process.env.APP_NAME ?? 'Flui Demo Next.js + PostgreSQL';
  const version = process.env.APP_VERSION ?? '1.0.0';

  return (
    <main style={{ maxWidth: 800, margin: '0 auto', padding: '4rem 2rem' }}>
      <div
        style={{
          display: 'inline-block',
          padding: '0.4rem 0.9rem',
          borderRadius: '999px',
          background: 'linear-gradient(135deg, #4f9eff, #a855f7)',
          color: '#fff',
          fontSize: '0.8rem',
          fontWeight: 600,
          marginBottom: '1.5rem',
        }}
      >
        🚀 Flui Demo Application
      </div>

      <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{appName}</h1>
      <p style={{ color: '#888', marginBottom: '2rem' }}>
        Next.js 16 · PostgreSQL · Standalone build · v{version}
      </p>

      <section style={panelStyle}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Add an item</h2>
        <p style={{ color: '#888', fontSize: '0.9rem', marginBottom: '1rem' }}>
          Items are stored in the PostgreSQL database Flui installed next to this application.
          Restart or redeploy it: they are still here.
        </p>
        <form action={addItem} style={{ display: 'grid', gap: '0.75rem' }}>
          <input name="name" placeholder="Name" required maxLength={100} style={inputStyle} />
          <input
            name="description"
            placeholder="Description"
            required
            maxLength={500}
            style={inputStyle}
          />
          <button type="submit" style={buttonStyle}>
            Save to the database
          </button>
        </form>
      </section>

      <section style={panelStyle}>
        {items === null ? (
          <>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Items</h2>
            <p style={{ color: '#f0a050' }}>
              The database is not reachable yet. If the application has just been deployed, it is
              probably still starting: reload in a few seconds.
            </p>
          </>
        ) : (
          <>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Items ({items.length})</h2>
            {items.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  padding: '0.75rem 0',
                  borderBottom: '1px solid #2a2a35',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{item.name}</div>
                  <div style={{ color: '#888', fontSize: '0.9rem' }}>{item.description}</div>
                </div>
                <form action={removeItem}>
                  <input type="hidden" name="id" value={item.id} />
                  <button type="submit" style={linkButtonStyle} aria-label={`Delete ${item.name}`}>
                    Delete
                  </button>
                </form>
              </div>
            ))}
          </>
        )}
      </section>

      <section style={panelStyle}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>API Endpoints</h2>
        <ul style={{ listStyle: 'none', display: 'grid', gap: '0.5rem' }}>
          <li>
            <code style={codeStyle}>GET</code> <a href="/api/health">/api/health</a> — service and
            database health
          </li>
          <li>
            <code style={codeStyle}>GET</code> <a href="/api/items">/api/items</a> — list items
          </li>
          <li>
            <code style={codeStyle}>POST</code> <span>/api/items</span> — create item
          </li>
          <li>
            <code style={codeStyle}>GET</code> <a href="/api/openapi">/api/openapi</a> — OpenAPI
            spec
          </li>
          <li>
            <code style={codeStyle}>GET</code> <a href="/docs">/docs</a> — Swagger UI
          </li>
        </ul>
      </section>

      <footer
        style={{
          marginTop: '3rem',
          paddingTop: '1.5rem',
          borderTop: '1px solid #2a2a35',
          color: '#666',
          fontSize: '0.85rem',
          textAlign: 'center',
        }}
      >
        Powered by{' '}
        <a href="https://flui.cloud" style={{ color: '#4f9eff' }}>
          Flui
        </a>
      </footer>
    </main>
  );
}

const panelStyle: React.CSSProperties = {
  background: '#15151c',
  border: '1px solid #2a2a35',
  borderRadius: '12px',
  padding: '1.5rem',
  marginBottom: '2rem',
};

const inputStyle: React.CSSProperties = {
  background: '#0d0d12',
  border: '1px solid #2a2a35',
  borderRadius: '8px',
  color: 'inherit',
  padding: '0.6rem 0.75rem',
  font: 'inherit',
};

const buttonStyle: React.CSSProperties = {
  justifySelf: 'start',
  background: '#4f9eff',
  border: 'none',
  borderRadius: '8px',
  color: '#fff',
  fontWeight: 600,
  padding: '0.6rem 1rem',
  cursor: 'pointer',
};

const linkButtonStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: '#888',
  cursor: 'pointer',
  font: 'inherit',
  fontSize: '0.85rem',
};

const codeStyle: React.CSSProperties = {
  display: 'inline-block',
  background: '#2a2a35',
  color: '#4f9eff',
  padding: '0.1rem 0.4rem',
  borderRadius: '4px',
  fontSize: '0.75rem',
  fontWeight: 600,
  marginRight: '0.4rem',
};
