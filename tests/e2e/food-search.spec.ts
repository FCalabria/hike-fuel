import { test, expect, type Page } from '@playwright/test';

const MOCK_RESULTS = [
  {
    id: '111',
    source: 'openfoodfacts',
    name: 'Uvas pasas',
    brand: 'Hacendado',
    kcal: 299,
    unitLabel: '100gr',
    nutritionalData: {
      quantity: '100',
      energy: '299',
      fats: '0.5',
      carbs: '79',
      sugar: '59',
      protein: '3.1',
      salt: '0.03',
    },
  },
  {
    id: '222',
    source: 'openfoodfacts',
    name: 'Uvas frescas',
    brand: null,
    kcal: 69,
    unitLabel: '100gr',
    nutritionalData: {
      quantity: '100',
      energy: '69',
      fats: '0.2',
      carbs: '18',
      sugar: '15.5',
      protein: '0.7',
      salt: '0',
    },
  },
];

async function mockSearchFoods(page: Page, results = MOCK_RESULTS) {
  await page.route('**/searchFoods?*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ results }),
    });
  });
}

test.describe('Hike Fuel - Food Search Autocomplete', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('1. should show results dropdown with name and kcal per unit', async ({
    page,
  }) => {
    await mockSearchFoods(page);

    await page.getByPlaceholder('Alimento').fill('Uvas');

    const listbox = page.getByRole('listbox', {
      name: 'Resultados de alimentos',
    });
    await expect(listbox).toBeVisible();
    await expect(listbox.getByText('Uvas pasas')).toBeVisible();
    await expect(listbox.getByText('299 kcal/100gr')).toBeVisible();
    await expect(listbox.getByText('Uvas frescas')).toBeVisible();
    await expect(listbox.getByText('69 kcal/100gr')).toBeVisible();
  });

  test('2. should close dropdown via close button without altering manual input', async ({
    page,
  }) => {
    await mockSearchFoods(page);

    const foodInput = page.getByPlaceholder('Alimento');
    await foodInput.fill('Uvas');

    const listbox = page.getByRole('listbox', {
      name: 'Resultados de alimentos',
    });
    await expect(listbox).toBeVisible();

    await page.getByRole('button', { name: 'Cerrar resultados' }).click();

    await expect(listbox).toBeHidden();
    await expect(foodInput).toHaveValue('Uvas');
    await expect(page.getByLabel('Energía')).toHaveValue('');
  });

  test('3. should close dropdown with Escape without selecting', async ({
    page,
  }) => {
    await mockSearchFoods(page);

    const foodInput = page.getByPlaceholder('Alimento');
    await foodInput.fill('Uvas');

    const listbox = page.getByRole('listbox', {
      name: 'Resultados de alimentos',
    });
    await expect(listbox).toBeVisible();

    await foodInput.press('Escape');

    await expect(listbox).toBeHidden();
    await expect(foodInput).toHaveValue('Uvas');
    await expect(page.getByLabel('Energía')).toHaveValue('');
  });

  test('4. should fill nutritional form when clicking a search result', async ({
    page,
  }) => {
    await mockSearchFoods(page);

    const foodInput = page.getByPlaceholder('Alimento');
    await foodInput.fill('Uvas');

    const listbox = page.getByRole('listbox', {
      name: 'Resultados de alimentos',
    });
    await expect(listbox).toBeVisible();

    await listbox.getByRole('option').first().click();

    await expect(listbox).toBeHidden();
    await expect(foodInput).toHaveValue('Uvas pasas');
    await expect(page.getByLabel('Porción')).toHaveValue('100');
    await expect(page.getByLabel('Energía')).toHaveValue('299');
    await expect(page.getByLabel('Grasas')).toHaveValue('0.5');
    await expect(page.getByLabel('Hidratos de carbono')).toHaveValue('79');
    await expect(page.getByLabel('de los cuales, azúcares')).toHaveValue('59');
    await expect(page.getByLabel('Proteinas')).toHaveValue('3.1');
    await expect(page.getByLabel('Sal')).toHaveValue('0.03');
  });

  test('5. should navigate and select result with keyboard', async ({
    page,
  }) => {
    await mockSearchFoods(page);

    const foodInput = page.getByPlaceholder('Alimento');
    await foodInput.fill('Uvas');

    const listbox = page.getByRole('listbox', {
      name: 'Resultados de alimentos',
    });
    await expect(listbox).toBeVisible();

    await foodInput.press('ArrowDown');
    await foodInput.press('ArrowDown');
    await foodInput.press('Enter');

    await expect(listbox).toBeHidden();
    await expect(foodInput).toHaveValue('Uvas frescas');
    await expect(page.getByLabel('Energía')).toHaveValue('69');
  });
});
