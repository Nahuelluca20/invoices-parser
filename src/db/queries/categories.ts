import { and, eq } from "drizzle-orm";
import type { Database } from "../connection";
import { categories, expenseTypes, subcategories } from "../schemas/categories";

export async function getAllActiveCategories(db: Database) {
  return await db.select().from(categories).where(eq(categories.active, true));
}

export async function getActiveSubcategoriesByCategory(
  db: Database,
  categoryId: string
) {
  return await db
    .select()
    .from(subcategories)
    .where(
      and(
        eq(subcategories.categoryId, categoryId),
        eq(subcategories.active, true)
      )
    );
}

export async function getAllActiveSubcategories(db: Database) {
  return await db
    .select({
      id: subcategories.id,
      name: subcategories.name,
      description: subcategories.description,
      categoryId: subcategories.categoryId,
      categoryName: categories.name,
      afipDeductibleOverride: subcategories.afipDeductibleOverride,
    })
    .from(subcategories)
    .leftJoin(categories, eq(subcategories.categoryId, categories.id))
    .where(
      and(
        eq(subcategories.active, true),
        eq(categories.active, true)
      )
    );
}

export async function getAllActiveExpenseTypes(db: Database) {
  return await db
    .select()
    .from(expenseTypes)
    .where(eq(expenseTypes.active, true));
}

export async function getCategoriesForAI(db: Database) {
  const allCategories = await getAllActiveCategories(db);
  const allSubcategories = await getAllActiveSubcategories(db);
  const allExpenseTypes = await getAllActiveExpenseTypes(db);

  const categoriesMap: Record<string, string[]> = {};

  for (const category of allCategories) {
    categoriesMap[category.id] = [];
  }

  for (const subcategory of allSubcategories) {
    if (subcategory.categoryId && categoriesMap[subcategory.categoryId]) {
      categoriesMap[subcategory.categoryId].push(subcategory.id);
    }
  }

  return {
    categories: categoriesMap,
    expenseTypes: allExpenseTypes.map((et) => et.id),
    categoryDescriptions: Object.fromEntries(
      allCategories.map((c) => [c.id, c.description])
    ),
    subcategoryDescriptions: Object.fromEntries(
      allSubcategories.map((sc) => [sc.id, sc.description])
    ),
    expenseTypeDescriptions: Object.fromEntries(
      allExpenseTypes.map((et) => [et.id, et.description])
    ),
  };
}
