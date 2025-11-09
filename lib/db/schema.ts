import { integer, sqliteTable, text, real } from "drizzle-orm/sqlite-core"
import { relations } from 'drizzle-orm';

// Products/Menu Items
export const products = sqliteTable("products", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  description: text("description"),
  price: real("price").notNull(),
  category: text("category").notNull(),
  image: text("image"),
  isActive: integer("is_active", { mode: "boolean" }).default(true),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  syncedToCloud: integer("synced_to_cloud", { mode: "boolean" }).default(false),
  cloudId: text("cloud_id"),
});

export const productsRelations = relations(products, ({ many }) => ({
  orderItems: many(orderItems)
}));

// Orders
export const orders = sqliteTable("orders", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  orderNumber: text("order_number").notNull().unique(),
  status: text("status", {
    enum: ["pending", "preparing", "ready", "completed", "cancelled"],
  }).default("pending"),
  totalAmount: real("total_amount").notNull(),
  customerName: text("customer_name"),
  notes: text("notes"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  completedAt: integer("completed_at", { mode: "timestamp" }),
  syncedToCloud: integer("synced_to_cloud", { mode: "boolean" }).default(false),
  cloudId: text("cloud_id"),
});

export const ordersRelations = relations(orders, ({ many }) => ({
  items: many(orderItems)
}));

// Order Items (line items)
export const orderItems = sqliteTable("order_items", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  orderId: text("order_id")
    .notNull(),  // We'll define the relation separately
  productId: text("product_id")
    .notNull(),  // We'll define the relation separately
  quantity: integer("quantity").notNull(),
  unitPrice: real("unit_price").notNull(),
  subtotal: real("subtotal").notNull(),
});

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));

// Sync Queue
export const syncQueue = sqliteTable("sync_queue", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  entityType: text("entity_type", {
    enum: ["product", "order", "orderItem"],
  }).notNull(),
  entityId: text("entity_id").notNull(),
  action: text("action", { enum: ["create", "update", "delete"] }).notNull(),
  data: text("data").notNull(), // JSON stringified
  retryCount: integer("retry_count").default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
})

// Sync Status
export const syncStatus = sqliteTable("sync_status", {
  id: text("id").primaryKey().default("sync_status"),
  lastSyncedAt: integer("last_synced_at", { mode: "timestamp" }),
  isOnline: integer("is_online", { mode: "boolean" }).default(false),
  pendingSyncCount: integer("pending_sync_count").default(0),
})
