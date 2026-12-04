import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  loader,
  mapOpenFoodFactsToSearchResult,
} from '~/routes/searchFoods';
import * as openFoodFacts from '~/utils/openFoodFacts';

describe('searchFoods route', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('mapOpenFoodFactsToSearchResult', () => {
    it('should map an OpenFoodFactsProduct to FoodSearchResult with salt in grams', () => {
      const result = mapOpenFoodFactsToSearchResult(
        {
          code: '8410000000001',
          name: 'Almendras tostadas',
          brand: 'Hacendado',
          serving_size_g: 30,
          calories_kcal: 612.4,
          carbs_g: 5.2,
          sugars_g: 4.1,
          fat_g: 54.3,
          protein_g: 21.5,
          sodium_mg: 400, // 400mg sodium = 1g salt
          image_url: null,
        },
        0
      );

      expect(result).toEqual({
        id: '8410000000001',
        source: 'openfoodfacts',
        name: 'Almendras tostadas',
        brand: 'Hacendado',
        kcal: 612,
        unitLabel: '100gr',
        nutritionalData: {
          quantity: '100',
          energy: '612.4',
          fats: '54.3',
          carbs: '5.2',
          sugar: '4.1',
          protein: '21.5',
          salt: '1',
        },
      });
    });

    it('should generate a fallback id when barcode is empty', () => {
      const result = mapOpenFoodFactsToSearchResult(
        {
          code: '',
          name: 'Uvas pasas',
          brand: null,
          serving_size_g: 100,
          calories_kcal: 299,
          carbs_g: 79,
          sugars_g: 59,
          fat_g: 0.5,
          protein_g: 3.1,
          sodium_mg: 12,
          image_url: null,
        },
        2
      );

      expect(result.id).toBe('off-2-Uvas pasas');
      expect(result.nutritionalData.salt).toBe('0.03');
    });

    it('should use serving_size_g and unit label when nutrition_per_serving is true', () => {
      const result = mapOpenFoodFactsToSearchResult(
        {
          code: '222',
          name: 'Barrita',
          brand: null,
          serving_size_g: 45,
          calories_kcal: 190,
          carbs_g: 22,
          sugars_g: 10,
          fat_g: 7,
          protein_g: 8,
          sodium_mg: 80,
          image_url: null,
          nutrition_per_serving: true,
        },
        0
      );

      expect(result.unitLabel).toBe('45gr');
      expect(result.nutritionalData.quantity).toBe('45');
      expect(result.nutritionalData.energy).toBe('190');
    });
  });

  describe('loader', () => {
    it('should return empty results without calling Open Food Facts when query is shorter than 2 chars', async () => {
      const spy = vi.spyOn(openFoodFacts, 'searchOpenFoodFacts');
      const response = await loader({
        request: new Request('http://localhost/searchFoods?q=a'),
      } as unknown as Parameters<typeof loader>[0]);

      const body = await response.json();
      expect(body).toEqual({ results: [] });
      expect(spy).not.toHaveBeenCalled();
    });

    it('should search Open Food Facts and return mapped results', async () => {
      const spy = vi
        .spyOn(openFoodFacts, 'searchOpenFoodFacts')
        .mockResolvedValue([
          {
            code: '111',
            name: 'Uvas',
            brand: null,
            serving_size_g: 100,
            calories_kcal: 35,
            carbs_g: 8.5,
            sugars_g: 8.1,
            fat_g: 0.2,
            protein_g: 0.6,
            sodium_mg: 2,
            image_url: null,
          },
        ]);

      const response = await loader({
        request: new Request('http://localhost/searchFoods?q=uvas'),
      } as unknown as Parameters<typeof loader>[0]);

      const body = await response.json();
      expect(spy).toHaveBeenCalledWith('uvas', { pageSize: 8 });
      expect(body.results).toHaveLength(1);
      expect(body.results[0]).toMatchObject({
        name: 'Uvas',
        kcal: 35,
        unitLabel: '100gr',
      });
    });
  });
});
