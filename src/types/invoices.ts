import { z } from "zod";

const DateLike = z.string().min(4).nullable().optional();

export const InvoiceExtractSchema = z.object({
	// Issuer
	issuerName: z.string().nullable().optional(),
	issuerTaxId: z.string().nullable().optional(), // CUIT/CUIL/IVA
	issuerAddress: z.string().nullable().optional(),
	issuerPhone: z.string().nullable().optional(),
	issuerEmail: z.string().nullable().optional(),

	// Recipient
	recipientName: z.string().nullable().optional(),
	recipientTaxId: z.string().nullable().optional(),
	recipientAddress: z.string().nullable().optional(),
	recipientPhone: z.string().nullable().optional(),
	recipientEmail: z.string().nullable().optional(),

	// Metadata
	invoiceNumber: z.string().nullable().optional(),
	invoiceDate: DateLike, // "2025-08-31" o "31/08/2025"
	dueDate: DateLike,
	description: z.string().nullable().optional(),

	// Números
	totalPrice: z
		.union([z.number(), z.string(), z.null()])
		.optional()
		.transform((v) =>
			v === null || v === undefined
				? 0
				: Number(
						String(v)
							.replace(/[^\d,.-]/g, "")
							.replace(",", "."),
					),
		),
	invoiceType: z.string().nullable().optional(), // "A" | "B" | "C" | "E" | "M" | "NC" etc.
	afipDeductible: z.boolean().nullable().optional(), // true/false
});
export type InvoiceExtract = z.infer<typeof InvoiceExtractSchema>;
