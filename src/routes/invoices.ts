import Anthropic from "@anthropic-ai/sdk";
import { Hono } from "hono";
import type { Bindings } from "..";
import { createDb } from "../db/connection";
import { processInvoicePDF } from "../services/invoice-processing";

const invoicesRoute = new Hono<{ Bindings: Bindings }>();

invoicesRoute.post("/upload-pdf", async (c) => {
	try {
		const formData = await c.req.formData();
		const file = formData.get("file");

		if (!(file instanceof File)) {
			return c.json(
				{ error: 'The "file" field is missing in the form data.' },
				400,
			);
		}
		if (file.type !== "application/pdf") {
			return c.json({ error: "The file must be PDF" }, 400);
		}

		const anthropic = new Anthropic({ apiKey: c.env.ANTHROPIC_API_KEY });
		const db = createDb(c.env.DB);

		// Process the invoice using the extracted service function
		const result = await processInvoicePDF(file, anthropic, db);

		return c.json({
			ok: true,
			id: result.id,
			extracted: result.extracted,
			classification: result.classification,
		});
	} catch (error) {
		console.error("Invoice processing failed:", error);
		return c.json(
			{
				error:
					error instanceof Error ? error.message : "Unknown error occurred",
			},
			500,
		);
	}
});

export default invoicesRoute;
