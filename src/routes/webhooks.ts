import { Hono } from "hono";
import { Webhook } from "svix";
import { createDb } from "../db/connection";
import { handleUserEvent, UserEvents } from "../db/queries/user";
import type { Bindings } from "../index";
import {
	type ClerkWebhookPayload,
	ClerkWebhookPayloadSchema,
	type TransformedUserData,
} from "../types/webhook";

const webhooksRoutes = new Hono<{ Bindings: Bindings }>();

const ALLOWED_EVENTS = Object.values(UserEvents);

webhooksRoutes.post("/clerk", async (c) => {
	try {
		// Get webhook secret from environment
		const webhookSecret = c.env.CLERK_WEBHOOK_SECRET;
		if (!webhookSecret) {
			return c.json({ error: "Webhook secret not configured" }, 500);
		}

		// Verify webhook signature
		const body = await c.req.text();
		const headers = c.req.header();

		const wh = new Webhook(webhookSecret);
		let payload: ClerkWebhookPayload;

		try {
			payload = wh.verify(body, headers) as ClerkWebhookPayload;
		} catch (err) {
			return c.json({ error: "Invalid webhook signature" }, 401);
		}

		// Validate payload structure
		const validationResult = ClerkWebhookPayloadSchema.safeParse(payload);
		if (!validationResult.success) {
			return c.json(
				{
					error: "Invalid payload structure",
					details: validationResult.error.issues,
				},
				400,
			);
		}

		const { data: userData, type: eventType } = validationResult.data;

		// Check if event type is supported
		if (!ALLOWED_EVENTS.includes(eventType)) {
			return c.json({ error: `Unsupported event type: ${eventType}` }, 400);
		}

		// Transform user data safely
		const primaryEmail =
			userData.email_addresses.find(
				(email) => email.id === userData.primary_email_address_id,
			) || userData.email_addresses[0];

		if (!primaryEmail) {
			return c.json({ error: "No email address found for user" }, 400);
		}

		const userDataParsed: TransformedUserData = {
			id: userData.id,
			userName: userData.username ?? "",
			emailAddresses: primaryEmail.email_address,
			firstName: userData.first_name,
			lastName: userData.last_name,
			imageUrl: userData.image_url,
		};

		// Handle the user event
		const db = createDb(c.env.DB);
		const result = await handleUserEvent(db, eventType, userDataParsed);

		return c.json({ success: true, result });
	} catch (error) {
		console.error("Webhook error:", error);
		return c.json(
			{
				error: error instanceof Error ? error.message : "Internal server error",
			},
			500,
		);
	}
});

export default webhooksRoutes;
