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

app.get("/", (c) => {
	return c.text("Hello Hono!");
});

/** Only use to populate database */
// app.route("/seed", seed);

/** Only use for test the local db connection */
// app.get("/db-test", async (c) => {
//   const db = createDb(c.env.DB);
//   try {
//     // Test if categories table exists and is accessible
//     const { categories, subcategories, expenseTypes } = await import(
//       "./db/schemas/categories"
//     );
//     const categoryCount = await db.select().from(categories);
//     const subcategoryCount = await db.select().from(subcategories);
//     const expenseTypeCount = await db.select().from(expenseTypes);

//     return c.json({
//       message: "Database connection ready",
//       counts: {
//         categories: categoryCount.length,
//         subcategories: subcategoryCount.length,
//         expenseTypes: expenseTypeCount.length,
//       },
//     });
//   } catch (error) {
//     return c.json({
//       message: "Database connection ready but tables may not exist",
//       error: error instanceof Error ? error.message : "Unknown error",
//     });
//   }
// });

export default app;
