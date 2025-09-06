import type { Database } from "./connection";
import { categories, expenseTypes, subcategories } from "./schemas/categories";
import {
  categorySeedData,
  expenseTypeSeedData,
  subcategorySeedData,
} from "./seed-data/categories";

export async function seedCategories(db: Database) {
  console.log("Seeding categories...");

  // Insert categories
  await db.insert(categories).values(categorySeedData).onConflictDoNothing();
  console.log(`Inserted ${categorySeedData.length} categories`);

  // Insert subcategories
  await db
    .insert(subcategories)
    .values(subcategorySeedData)
    .onConflictDoNothing();
  console.log(`Inserted ${subcategorySeedData.length} subcategories`);

  // Insert expense types
  await db
    .insert(expenseTypes)
    .values(expenseTypeSeedData)
    .onConflictDoNothing();
  console.log(`Inserted ${expenseTypeSeedData.length} expense types`);

  console.log("Categories seeding completed!");
}

export async function seedAll(db: Database) {
  await seedCategories(db);
}
