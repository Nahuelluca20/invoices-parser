import { z } from "zod";

// Clerk webhook event types
export type ClerkWebhookEventType =
	| "user.created"
	| "user.updated"
	| "user.deleted";

// Email address schema
export const EmailAddressSchema = z.object({
	id: z.string(),
	email_address: z.string().email(),
	verification: z
		.object({
			status: z.string(),
			strategy: z.string(),
		})
		.nullable(),
	linked_to: z.array(z.any()).default([]),
	created_at: z.number(),
	updated_at: z.number(),
});

// Clerk user data schema
export const ClerkUserDataSchema = z.object({
	id: z.string(),
	object: z.literal("user"),
	username: z.string().nullable(),
	first_name: z.string().nullable(),
	last_name: z.string().nullable(),
	image_url: z.string().url().nullable(),
	has_image: z.boolean(),
	primary_email_address_id: z.string().nullable(),
	primary_phone_number_id: z.string().nullable(),
	primary_web3_wallet_id: z.string().nullable(),
	password_enabled: z.boolean(),
	two_factor_enabled: z.boolean(),
	totp_enabled: z.boolean(),
	backup_code_enabled: z.boolean(),
	email_addresses: z.array(EmailAddressSchema),
	phone_numbers: z.array(z.any()).default([]),
	web3_wallets: z.array(z.any()).default([]),
	external_accounts: z.array(z.any()).default([]),
	saml_accounts: z.array(z.any()).default([]),
	public_metadata: z.record(z.string(), z.any()).default({}),
	private_metadata: z.record(z.string(), z.any()).default({}),
	unsafe_metadata: z.record(z.string(), z.any()).default({}),
	external_id: z.string().nullable(),
	last_sign_in_at: z.number().nullable(),
	banned: z.boolean(),
	locked: z.boolean(),
	lockout_expires_in_seconds: z.number().nullable(),
	verification_attempts_remaining: z.number(),
	created_at: z.number(),
	updated_at: z.number(),
	delete_self_enabled: z.boolean(),
	create_organization_enabled: z.boolean(),
	last_active_at: z.number().nullable(),
});

// Main webhook payload schema
export const ClerkWebhookPayloadSchema = z.object({
	data: ClerkUserDataSchema,
	object: z.literal("event"),
	type: z.enum(["user.created", "user.updated", "user.deleted"]),
});

// TypeScript types
export type EmailAddress = z.infer<typeof EmailAddressSchema>;
export type ClerkUserData = z.infer<typeof ClerkUserDataSchema>;
export type ClerkWebhookPayload = z.infer<typeof ClerkWebhookPayloadSchema>;

// Transformed user data for database
export const TransformedUserDataSchema = z.object({
	id: z.string(),
	userName: z.string(),
	emailAddresses: z.email(),
	firstName: z.string().nullable(),
	lastName: z.string().nullable(),
	imageUrl: z.string().url().nullable(),
});

export type TransformedUserData = z.infer<typeof TransformedUserDataSchema>;
