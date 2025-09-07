import Anthropic from "@anthropic-ai/sdk";
import { Hono } from "hono";
import type { Bindings } from "..";
import { createDb } from "../db/connection";
import { invoice } from "../db/schemas/invoices";
import { InvoiceExtractSchema } from "../types/invoices";
import { normalizeTaxId, toDate } from "../utils/invoice-helpers";

const invoicesRoute = new Hono<{ Bindings: Bindings }>();

invoicesRoute.post("/upload-pdf", async (c) => {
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

	const prompt = [
		"Extraé los campos de la factura/boleta en español de Argentina.",
		"Formato de salida: EXACTAMENTE el JSON del schema provisto por el sistema.",
		"Reglas:",
		"- No agregues texto fuera del JSON.",
		"- `totalPrice` sin símbolos ($, ARS) y con punto como separador decimal.",
		"- `invoiceDate` y `dueDate` en ISO (YYYY-MM-DD) si es posible; sino dd/mm/yyyy.",
		"- `issuerTaxId` y `recipientTaxId` en bruto (el sistema luego normaliza a dígitos).",
		"- Si un campo no aparece, omítelo o déjalo vacío según el schema.",
		"",
		"Considerá facturas AFIP tipo A/B/C/E, monotributo y servicios (luz/agua/gas).",
	].join("\n");

	// Convert PDF to base64
	const arrayBuffer = await file.arrayBuffer();
	const base64 = Buffer.from(arrayBuffer).toString("base64");

	// Call Claude Messages API with PDF document
	const response = await anthropic.messages.create({
		model: "claude-3-7-sonnet-20250219",
		max_tokens: 4000,
		messages: [
			{
				role: "user",
				content: [
					{
						type: "document",
						source: {
							type: "base64",
							media_type: "application/pdf",
							data: base64,
						},
					},
					{
						type: "text",
						text: prompt,
					},
				],
			},
		],
		tools: [
			{
				name: "extract_invoice",
				description: "Extract invoice data from the PDF",
				input_schema: {
					type: "object",
					properties: {
						issuerName: { type: "string", nullable: true },
						issuerTaxId: { type: "string", nullable: true },
						issuerAddress: { type: "string", nullable: true },
						issuerPhone: { type: "string", nullable: true },
						issuerEmail: { type: "string", nullable: true },
						recipientName: { type: "string", nullable: true },
						recipientTaxId: { type: "string", nullable: true },
						recipientAddress: { type: "string", nullable: true },
						recipientPhone: { type: "string", nullable: true },
						recipientEmail: { type: "string", nullable: true },
						invoiceNumber: { type: "string", nullable: true },
						invoiceDate: { type: "string", nullable: true },
						dueDate: { type: "string", nullable: true },
						description: { type: "string", nullable: true },
						totalPrice: {
							oneOf: [{ type: "number" }, { type: "string" }, { type: "null" }],
						},
						invoiceType: { type: "string", nullable: true },
						afipDeductible: { type: "boolean", nullable: true },
					},
					required: [],
				},
			},
		],
	});

	// Extract the tool use result
	const toolUse = response.content.find(
		(content) => content.type === "tool_use",
	);
	if (!toolUse) {
		return c.json({ error: "Failed to extract invoice data" }, 500);
	}

	const extractedResult = InvoiceExtractSchema.safeParse(toolUse.input);
	if (!extractedResult.success) {
		return c.json(
			{ error: "Invalid extracted data", details: extractedResult.error },
			500,
		);
	}
	const extracted = extractedResult.data;

	const id = crypto.randomUUID();

	const values = {
		id,
		ownerId: "user_29w83sxmDNGwOuEthce5gg56FcC",

		issuerName: extracted.issuerName ?? null,
		issuerTaxId: normalizeTaxId(extracted.issuerTaxId),
		issuerAddress: extracted.issuerAddress ?? null,
		issuerPhone: extracted.issuerPhone ?? null,
		issuerEmail: extracted.issuerEmail ?? null,

		recipientName: extracted.recipientName ?? null,
		recipientTaxId: normalizeTaxId(extracted.recipientTaxId),
		recipientAddress: extracted.recipientAddress ?? null,
		recipientPhone: extracted.recipientPhone ?? null,
		recipientEmail: extracted.recipientEmail ?? null,

		invoiceNumber: extracted.invoiceNumber ?? null,

		invoiceDate: toDate(extracted.invoiceDate),
		dueDate: toDate(extracted.dueDate),

		description: extracted.description ?? null,
		totalPrice: Number(extracted.totalPrice ?? 0),
		invoiceType: extracted.invoiceType ?? null,
		status: "pending",

		mainCategoryId: null,
		subcategoryId: null,

		afipDeductible:
			typeof extracted.afipDeductible === "boolean"
				? extracted.afipDeductible
				: null,
	};

	const db = createDb(c.env.DB);
	await db.insert(invoice).values(values).run();

	return c.json({ ok: true, id, extracted });
});

export default invoicesRoute;
