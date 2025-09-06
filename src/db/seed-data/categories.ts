export const categorySeedData = [
	{
		id: "infrastructure",
		name: "Infrastructure",
		description: "Technology infrastructure and hosting services",
		afipDeductibleDefault: true,
	},
	{
		id: "professional_services",
		name: "Professional Services",
		description:
			"Legal, accounting, consulting, and other professional services",
		afipDeductibleDefault: true,
	},
	{
		id: "marketing",
		name: "Marketing",
		description: "Advertising, promotion, and marketing activities",
		afipDeductibleDefault: true,
	},
	{
		id: "office",
		name: "Office",
		description: "Office supplies, equipment, and workspace expenses",
		afipDeductibleDefault: true,
	},
	{
		id: "utilities",
		name: "Utilities",
		description: "Public utilities and basic services",
		afipDeductibleDefault: true,
	},
	{
		id: "transport",
		name: "Transport",
		description: "Transportation and logistics expenses",
		afipDeductibleDefault: true,
	},
	{
		id: "taxes",
		name: "Taxes",
		description: "Tax payments and government fees",
		afipDeductibleDefault: false,
	},
	{
		id: "health",
		name: "Health",
		description: "Health insurance and medical services",
		afipDeductibleDefault: true,
	},
	{
		id: "education",
		name: "Education",
		description: "Training, courses, and educational materials",
		afipDeductibleDefault: true,
	},
	{
		id: "financial",
		name: "Financial",
		description: "Banking, insurance, and financial services",
		afipDeductibleDefault: true,
	},
];

export const subcategorySeedData = [
	// Infrastructure
	{
		id: "cloud_hosting",
		categoryId: "infrastructure",
		name: "Cloud Hosting",
		description: "Cloud hosting and server services",
	},
	{
		id: "domains",
		categoryId: "infrastructure",
		name: "Domains",
		description: "Domain registration and management",
	},
	{
		id: "cdn",
		categoryId: "infrastructure",
		name: "CDN",
		description: "Content delivery network services",
	},
	{
		id: "saas",
		categoryId: "infrastructure",
		name: "SaaS",
		description: "Software as a Service subscriptions",
	},

	// Professional Services
	{
		id: "legal",
		categoryId: "professional_services",
		name: "Legal",
		description: "Legal services and consultation",
	},
	{
		id: "accounting",
		categoryId: "professional_services",
		name: "Accounting",
		description: "Accounting and bookkeeping services",
	},
	{
		id: "consulting",
		categoryId: "professional_services",
		name: "Consulting",
		description: "Business consulting and advisory",
	},
	{
		id: "design",
		categoryId: "professional_services",
		name: "Design",
		description: "Graphic design and creative services",
	},

	// Marketing
	{
		id: "advertising",
		categoryId: "marketing",
		name: "Advertising",
		description: "Online and offline advertising",
	},
	{
		id: "social_media",
		categoryId: "marketing",
		name: "Social Media",
		description: "Social media marketing and management",
	},
	{
		id: "seo",
		categoryId: "marketing",
		name: "SEO",
		description: "Search engine optimization services",
	},
	{
		id: "content",
		categoryId: "marketing",
		name: "Content",
		description: "Content creation and marketing",
	},

	// Office
	{
		id: "supplies",
		categoryId: "office",
		name: "Supplies",
		description: "Office supplies and materials",
	},
	{
		id: "equipment",
		categoryId: "office",
		name: "Equipment",
		description: "Office equipment and hardware",
	},
	{
		id: "rent",
		categoryId: "office",
		name: "Rent",
		description: "Office rent and workspace costs",
	},
	{
		id: "furniture",
		categoryId: "office",
		name: "Furniture",
		description: "Office furniture and fixtures",
	},

	// Utilities
	{
		id: "electricity",
		categoryId: "utilities",
		name: "Electricity",
		description: "Electrical service bills",
	},
	{
		id: "water",
		categoryId: "utilities",
		name: "Water",
		description: "Water and sewer services",
	},
	{
		id: "gas",
		categoryId: "utilities",
		name: "Gas",
		description: "Natural gas services",
	},
	{
		id: "internet",
		categoryId: "utilities",
		name: "Internet",
		description: "Internet and broadband services",
	},
	{
		id: "phone",
		categoryId: "utilities",
		name: "Phone",
		description: "Phone and telecommunications",
	},

	// Transport
	{
		id: "fuel",
		categoryId: "transport",
		name: "Fuel",
		description: "Vehicle fuel and energy costs",
	},
	{
		id: "maintenance",
		categoryId: "transport",
		name: "Maintenance",
		description: "Vehicle maintenance and repairs",
	},
	{
		id: "parking",
		categoryId: "transport",
		name: "Parking",
		description: "Parking fees and tolls",
	},
	{
		id: "public_transport",
		categoryId: "transport",
		name: "Public Transport",
		description: "Public transportation costs",
	},

	// Taxes
	{
		id: "monotributo",
		categoryId: "taxes",
		name: "Monotributo",
		description: "Monotributo tax payments",
		afipDeductibleOverride: false,
	},
	{
		id: "afip_fees",
		categoryId: "taxes",
		name: "AFIP Fees",
		description: "AFIP administrative fees",
		afipDeductibleOverride: false,
	},
	{
		id: "municipal",
		categoryId: "taxes",
		name: "Municipal",
		description: "Municipal taxes and fees",
	},

	// Health
	{
		id: "insurance",
		categoryId: "health",
		name: "Insurance",
		description: "Health insurance premiums",
	},
	{
		id: "medical",
		categoryId: "health",
		name: "Medical",
		description: "Medical services and treatments",
	},
	{
		id: "pharmacy",
		categoryId: "health",
		name: "Pharmacy",
		description: "Medications and pharmacy expenses",
	},

	// Education
	{
		id: "courses",
		categoryId: "education",
		name: "Courses",
		description: "Professional courses and training",
	},
	{
		id: "books",
		categoryId: "education",
		name: "Books",
		description: "Books and educational materials",
	},
	{
		id: "conferences",
		categoryId: "education",
		name: "Conferences",
		description: "Conferences and seminars",
	},

	// Financial
	{
		id: "banking",
		categoryId: "financial",
		name: "Banking",
		description: "Bank fees and services",
	},
	{
		id: "insurance_general",
		categoryId: "financial",
		name: "Insurance",
		description: "General insurance policies",
	},
	{
		id: "loans",
		categoryId: "financial",
		name: "Loans",
		description: "Loan payments and interest",
	},
];

export const expenseTypeSeedData = [
	{
		id: "operational",
		name: "Operational",
		description: "Day-to-day business operating expenses",
	},
	{
		id: "investment",
		name: "Investment",
		description: "Capital investments and long-term assets",
	},
	{
		id: "extraordinary",
		name: "Extraordinary",
		description: "One-time or unusual expenses",
	},
];
