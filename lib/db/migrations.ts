
import { sql } from "drizzle-orm"
import { db } from "."

export async function runMigrations() {

  try {
    // Create tables if they don't exist
    db.run(sql`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        category TEXT NOT NULL,
        image TEXT,
        is_active INTEGER DEFAULT 1,
        created_at INTEGER,
        updated_at INTEGER,
        synced_to_cloud INTEGER DEFAULT 0,
        cloud_id TEXT
      )
    `)

    db.run(sql`
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        order_number TEXT NOT NULL UNIQUE,
        status TEXT DEFAULT 'pending',
        total_amount REAL NOT NULL,
        customer_name TEXT,
        notes TEXT,
        created_at INTEGER,
        completed_at INTEGER,
        synced_to_cloud INTEGER DEFAULT 0,
        cloud_id TEXT
      )
    `)

    db.run(sql`
      CREATE TABLE IF NOT EXISTS order_items (
        id TEXT PRIMARY KEY,
        order_id TEXT NOT NULL,
        product_id TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        unit_price REAL NOT NULL,
        subtotal REAL NOT NULL,
        FOREIGN KEY(order_id) REFERENCES orders(id),
        FOREIGN KEY(product_id) REFERENCES products(id)
      )
    `)

    db.run(sql`
      CREATE TABLE IF NOT EXISTS sync_queue (
        id TEXT PRIMARY KEY,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        action TEXT NOT NULL,
        data TEXT NOT NULL,
        retry_count INTEGER DEFAULT 0,
        created_at INTEGER
      )
    `)

    db.run(sql`
      CREATE TABLE IF NOT EXISTS sync_status (
        id TEXT PRIMARY KEY DEFAULT 'sync_status',
        last_synced_at INTEGER,
        is_online INTEGER DEFAULT 0,
        pending_sync_count INTEGER DEFAULT 0
      )
    `)

    // Insert default sync status if it doesn't exist
    db.run(sql`
      INSERT OR IGNORE INTO sync_status (id, is_online, pending_sync_count)
      VALUES ('sync_status', 0, 0)
    `)

    console.log("[Migrations] All tables created successfully")
  } catch (error) {
    console.error("[Migrations] Error:", error)
    throw error
  }
}
