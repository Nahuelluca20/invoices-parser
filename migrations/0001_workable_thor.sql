PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_invoice` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`issuer_name` text,
	`issuer_tax_id` text,
	`issuer_address` text,
	`issuer_phone` text,
	`issuer_email` text,
	`recipient_name` text,
	`recipient_tax_id` text,
	`recipient_address` text,
	`recipient_phone` text,
	`recipient_email` text,
	`invoice_number` text,
	`invoice_date` integer,
	`due_date` integer,
	`description` text,
	`total_price` real NOT NULL,
	`invoice_type` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`main_category_id` text,
	`subcategory_id` text,
	`afip_deductible` integer,
	`expense_type_id` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`owner_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`main_category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`subcategory_id`) REFERENCES `subcategories`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`expense_type_id`) REFERENCES `expense_types`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_invoice`("id", "owner_id", "issuer_name", "issuer_tax_id", "issuer_address", "issuer_phone", "issuer_email", "recipient_name", "recipient_tax_id", "recipient_address", "recipient_phone", "recipient_email", "invoice_number", "invoice_date", "due_date", "description", "total_price", "invoice_type", "status", "main_category_id", "subcategory_id", "afip_deductible", "expense_type_id", "created_at", "updated_at") SELECT "id", "owner_id", "issuer_name", "issuer_tax_id", "issuer_address", "issuer_phone", "issuer_email", "recipient_name", "recipient_tax_id", "recipient_address", "recipient_phone", "recipient_email", "invoice_number", "invoice_date", "due_date", "description", "total_price", "invoice_type", "status", "main_category_id", "subcategory_id", "afip_deductible", "expense_type_id", "created_at", "updated_at" FROM `invoice`;--> statement-breakpoint
DROP TABLE `invoice`;--> statement-breakpoint
ALTER TABLE `__new_invoice` RENAME TO `invoice`;--> statement-breakpoint
PRAGMA foreign_keys=ON;