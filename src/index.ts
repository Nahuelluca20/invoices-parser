import type { D1Database } from "@cloudflare/workers-types";
import { Hono } from "hono";
import { createDb } from "./db/connection";
import invoices from "./routes/invoices";
import seed from "./routes/seed";
import webhooks from "./routes/webhooks";
import { generateAICategoriesPrompt } from "./utils/ai-categories";

export type Bindings = {
	DB: D1Database;
	CLERK_WEBHOOK_SECRET: string;
	ANTHROPIC_API_KEY: string;
};

const app = new Hono<{ Bindings: Bindings }>();

app.route("/webhooks", webhooks);
app.route("/invoices", invoices);

app.get("/", (c) => {
	return c.text("Hello Hono!");
});

app.get("/db-test", async (c) => {
	const db = createDb(c.env.DB);
	return c.json({ message: "Database connection ready" });
});

app.get("/ai-categories", async (c) => {
	try {
		const db = createDb(c.env.DB);
		const prompt = await generateAICategoriesPrompt(db);
		return c.text(prompt);
	} catch (error) {
		return c.json(
			{ error: error instanceof Error ? error.message : "Unknown error" },
			500,
		);
	}
});

app.route("/", seed);

export default app;
