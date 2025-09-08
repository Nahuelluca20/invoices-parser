import type { Database } from "./connection";
import { categories, expenseTypes, subcategories } from "./schemas/categories";
import {
	categorySeedData,
	expenseTypeSeedData,
	subcategorySeedData,
} from "./seed-data/categories";

export async function seedCategories(db: Database) {
	console.log("Seeding categories...");

	try {
		// Insert categories first
		await db.insert(categories).values(categorySeedData).onConflictDoNothing();
		console.log(`Inserted ${categorySeedData.length} categories`);

		// Insert expense types (no FK dependencies)
		await db
			.insert(expenseTypes)
			.values(expenseTypeSeedData)
			.onConflictDoNothing();
		console.log(`Inserted ${expenseTypeSeedData.length} expense types`);

		// Insert subcategories last (depends on categories)
		// Insert in smaller batches to identify issues
		for (let i = 0; i < subcategorySeedData.length; i += 5) {
			const batch = subcategorySeedData.slice(i, i + 5);
			try {
				await db.insert(subcategories).values(batch).onConflictDoNothing();
				console.log(
					`Inserted subcategories batch ${i / 5 + 1} (${batch.length} items)`,
				);
			} catch (error) {
				console.error(
					`Failed to insert subcategory batch starting at ${i}:`,
					error,
				);
				console.error("Batch data:", JSON.stringify(batch, null, 2));
				throw error;
			}
		}
		console.log(`Inserted ${subcategorySeedData.length} subcategories`);

		console.log("Categories seeding completed!");
	} catch (error) {
		console.error("Seeding error:", error);
		throw error;
	}
}

export async function seedAll(db: Database) {
	await seedCategories(db);
}
