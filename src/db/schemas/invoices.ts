import { sql } from "drizzle-orm";
import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "./users";
import { categories, subcategories, expenseTypes } from "./categories";

export const invoice = sqliteTable("invoice", {
  id: text("id")
    .primaryKey()
    .notNull()
    .default(sql`(uuid())`),
  ownerId: text("owner_id")
    .notNull()
    .references(() => user.id),
  // Issuer information (extracted by AI)
  issuerName: text("issuer_name"),
  issuerTaxId: text("issuer_tax_id"),
  issuerAddress: text("issuer_address"),
  issuerPhone: text("issuer_phone"),
  issuerEmail: text("issuer_email"),
  // Recipient information (extracted by AI)
  recipientName: text("recipient_name"),
  recipientTaxId: text("recipient_tax_id"),
  recipientAddress: text("recipient_address"),
  recipientPhone: text("recipient_phone"),
  recipientEmail: text("recipient_email"),
  // Invoice metadata
  invoiceNumber: text("invoice_number"),
  invoiceDate: integer("invoice_date", { mode: "timestamp" }),
  dueDate: integer("due_date", { mode: "timestamp" }),
  description: text("description"),
  totalPrice: real("total_price").notNull(),
  invoiceType: text("invoice_type"),
  status: text("status").notNull().default("pending"),
  // Classification fields
  mainCategoryId: text("main_category_id")
    .references(() => categories.id),
  subcategoryId: text("subcategory_id")
    .references(() => subcategories.id),
  afipDeductible: integer("afip_deductible", { mode: "boolean" }),
  expenseTypeId: text("expense_type_id")
    .references(() => expenseTypes.id),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});