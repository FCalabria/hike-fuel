import { type LoaderFunctionArgs } from 'react-router';
import { type NutritionalData } from '~/sharedTypes';
import {
  type OpenFoodFactsProduct,
  searchOpenFoodFacts,
} from '~/utils/openFoodFacts';

export interface FoodSearchResult {
  id: string;
  source: 'openfoodfacts' | 'supabase';
  name: string;
  brand: string | null;
  kcal: number;
  unitLabel: string;
  nutritionalData: NutritionalData;
}

function formatNumberInput(value: number): string {
  if (!Number.isFinite(value) || value < 0) return '0';
  return String(Math.round(value * 100) / 100);
}

export function mapOpenFoodFactsToSearchResult(
  product: OpenFoodFactsProduct,
  index: number
): FoodSearchResult {
  const saltGrams = Math.round((product.sodium_mg / 400) * 100) / 100;
  const baseQuantity = product.nutrition_per_serving
    ? product.serving_size_g
    : 100;
  const unitLabel = product.nutrition_per_serving
    ? `${formatNumberInput(baseQuantity)}gr`
    : '100gr';

  return {
    id: product.code || `off-${index}-${product.name}`,
    source: 'openfoodfacts',
    name: product.name,
    brand: product.brand,
    kcal: Math.round(product.calories_kcal),
    unitLabel,
    nutritionalData: {
      quantity: formatNumberInput(baseQuantity),
      energy: formatNumberInput(product.calories_kcal),
      fats: formatNumberInput(product.fat_g),
      carbs: formatNumberInput(product.carbs_g),
      sugar: formatNumberInput(product.sugars_g),
      protein: formatNumberInput(product.protein_g),
      salt: formatNumberInput(saltGrams),
    },
  };
}

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const query = url.searchParams.get('q')?.trim() ?? '';

  if (query.length < 2) {
    return Response.json({ results: [] satisfies FoodSearchResult[] });
  }

  const products = await searchOpenFoodFacts(query, { pageSize: 8 });
  const results = products.map(mapOpenFoodFactsToSearchResult);

  return Response.json({ results });
}
