import type Anthropic from "@anthropic-ai/sdk";
import type { Database } from "../db/connection";
import { invoice } from "../db/schemas/invoices";
import { type InvoiceExtract, InvoiceExtractSchema } from "../types/invoices";
import { generateAICategoriesPrompt } from "../utils/ai-categories";
import { normalizeTaxId, toDate } from "../utils/invoice-helpers";

// Types for processing
export interface InvoiceClassification {
	mainCategoryId: string | null;
	subcategoryId: string | null;
	expenseTypeId: string | null;
	afipDeductible: boolean | null;
}

export interface ProcessedInvoiceData {
	extracted: InvoiceExtract;
	classification: InvoiceClassification;
	id: string;
}

// Utility function to parse AI tool responses
export function parseAIToolResponse<T>(
	content: any[],
	toolName?: string,
): T | null {
	const toolUse = content.find(
		(item) => item.type === "tool_use" && (!toolName || item.name === toolName),
	);

	return toolUse ? (toolUse.input as T) : null;
}

// Build invoice description for AI classification
export function buildInvoiceDescription(extracted: InvoiceExtract): string {
	return `
Invoice Details:
- Issuer: ${extracted.issuerName || "Unknown"}
- Description: ${extracted.description || "No description"}
- Amount: ${extracted.totalPrice || 0}
- Type: ${extracted.invoiceType || "Unknown"}
	`.trim();
}

// Extract invoice data from PDF using AI
export async function extractInvoiceDataFromPDF(
	anthropic: Anthropic,
	file: File,
): Promise<InvoiceExtract> {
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

	// Extract and validate the tool use result
	const extractedData = parseAIToolResponse(
		response.content,
		"extract_invoice",
	);
	if (!extractedData) {
		throw new Error("Failed to extract invoice data");
	}

	const extractedResult = InvoiceExtractSchema.safeParse(extractedData);
	if (!extractedResult.success) {
		throw new Error("Invalid extracted data");
	}

	return extractedResult.data;
}

// Classify invoice using AI
export async function classifyInvoiceWithAI(
	anthropic: Anthropic,
	db: Database,
	extracted: InvoiceExtract,
): Promise<InvoiceClassification> {
	const defaultClassification: InvoiceClassification = {
		mainCategoryId: null,
		subcategoryId: null,
		expenseTypeId: null,
		afipDeductible: null,
	};

	try {
		const categoriesPrompt = await generateAICategoriesPrompt(db);
		const invoiceDescription = buildInvoiceDescription(extracted);

		const classificationResponse = await anthropic.messages.create({
			model: "claude-3-7-sonnet-20250219",
			max_tokens: 1000,
			messages: [
				{
					role: "user",
					content: `${categoriesPrompt}\n\nPlease classify this invoice:\n${invoiceDescription}`,
				},
			],
			tools: [
				{
					name: "classify_invoice",
					description: "Classify invoice into predefined categories",
					input_schema: {
						type: "object",
						properties: {
							main_category_id: { type: "string" },
							subcategory_id: { type: "string" },
							expense_type_id: { type: "string" },
							afip_deductible: { type: "boolean" },
						},
						required: [
							"main_category_id",
							"subcategory_id",
							"expense_type_id",
							"afip_deductible",
						],
					},
				},
			],
		});

		// Parse classification response
		const classificationData = parseAIToolResponse<{
			main_category_id: string;
			subcategory_id: string;
			expense_type_id: string;
			afip_deductible: boolean;
		}>(classificationResponse.content, "classify_invoice");

		if (!classificationData) {
			return defaultClassification;
		}

		return {
			mainCategoryId: classificationData.main_category_id || null,
			subcategoryId: classificationData.subcategory_id || null,
			expenseTypeId: classificationData.expense_type_id || null,
			afipDeductible: classificationData.afip_deductible,
		};
	} catch (error) {
		console.error("Classification failed:", error);
		return defaultClassification;
	}
}

// Transform extracted data to database format
export function mapExtractedDataToDatabase(
	extracted: InvoiceExtract,
	classification: InvoiceClassification,
	id: string,
) {
	return {
		id,
		ownerId: "user_29w83sxmDNGwOuEthce5gg56FcC", // Keeping hardcoded for testing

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

		mainCategoryId: classification.mainCategoryId,
		subcategoryId: classification.subcategoryId,
		expenseTypeId: classification.expenseTypeId,

		afipDeductible:
			classification.afipDeductible !== null
				? classification.afipDeductible
				: typeof extracted.afipDeductible === "boolean"
					? extracted.afipDeductible
					: null,
	};
}

// Save invoice to database
export async function saveInvoiceToDatabase(
	db: Database,
	invoiceData: ReturnType<typeof mapExtractedDataToDatabase>,
): Promise<void> {
	await db.insert(invoice).values(invoiceData).run();
}

// Main processing function that orchestrates the entire pipeline
export async function processInvoicePDF(
	file: File,
	anthropic: Anthropic,
	db: Database,
): Promise<ProcessedInvoiceData> {
	const id = crypto.randomUUID();

	// Extract data from PDF
	const extracted = await extractInvoiceDataFromPDF(anthropic, file);

	// Classify the invoice
	const classification = await classifyInvoiceWithAI(anthropic, db, extracted);

	// Transform and save to database
	const invoiceData = mapExtractedDataToDatabase(extracted, classification, id);
	await saveInvoiceToDatabase(db, invoiceData);

	return { extracted, classification, id };
}
