import { Hono } from "hono";
import { createDb } from "../db/connection";
import type { Bindings } from "../index";
import { handleUserEvent } from "../db/queries/user";

const webhooksRoutes = new Hono<{ Bindings: Bindings }>();

const ALLOWED_EVENTS = ["user.created", "user.deleted", "user.updated"];

webhooksRoutes.post("/clerk", async (c) => {
	const userData = await c.req.json();
	const eventType: string = userData.type;
	if (!ALLOWED_EVENTS.includes(eventType)) {
		throw new Error("We cannot manage the event type");
	}

	const db = createDb(c.env.DB);
	const userDataParsed = {
		id: userData.data.id,
		userName: userData.data.username ?? "",
		emailAddresses: userData.data.email_addresses[0].email_address,
		firstName: userData.data.first_name,
		lastName: userData.data.last_name,
		imageUrl: userData.data.image_url,
	};
	const handleEvent = await handleUserEvent(db, eventType, userDataParsed);

	return c.json(handleEvent || { success: true });
});

export default webhooksRoutes;
