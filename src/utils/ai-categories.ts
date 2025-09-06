import type { Database } from "../db/connection";
import { getCategoriesForAI } from "../db/queries/categories";

export async function generateAICategoriesPrompt(db: Database): Promise<string> {
  const categoriesData = await getCategoriesForAI(db);

  const categoriesText = Object.entries(categoriesData.categories)
    .map(([categoryId, subcategoryIds]) => {
      const categoryDesc = categoriesData.categoryDescriptions[categoryId] || "";
      const subcategoriesText = subcategoryIds
        .map(subcatId => {
          const subcatDesc = categoriesData.subcategoryDescriptions[subcatId] || "";
          return `    - ${subcatId}: ${subcatDesc}`;
        })
        .join('\n');
      
      return `  - ${categoryId}: ${categoryDesc}\n${subcategoriesText}`;
    })
    .join('\n\n');

  const expenseTypesText = categoriesData.expenseTypes
    .map(expenseTypeId => {
      const desc = categoriesData.expenseTypeDescriptions[expenseTypeId] || "";
      return `  - ${expenseTypeId}: ${desc}`;
    })
    .join('\n');

  return `You must classify this invoice using ONLY the following predefined categories and subcategories:

CATEGORIES AND SUBCATEGORIES:
${categoriesText}

EXPENSE TYPES:
${expenseTypesText}

CLASSIFICATION RULES:
1. main_category_id: Must be one of the category IDs listed above
2. subcategory_id: Must be one of the subcategory IDs under the chosen main category
3. expense_type_id: Must be one of: ${categoriesData.expenseTypes.join(', ')}
4. afip_deductible: true/false based on Argentine tax law and category defaults

Return your classification as a JSON object with this exact structure:
{
  "main_category_id": "category_id",
  "subcategory_id": "subcategory_id", 
  "expense_type_id": "expense_type_id",
  "afip_deductible": boolean
}`;
}

export async function getAICategoriesContext(db: Database) {
  return await getCategoriesForAI(db);
}