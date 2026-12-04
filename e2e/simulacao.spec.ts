import { test, expect, type Page } from '@playwright/test';

async function preencherSimulacao(page: Page, roundTrip = false): Promise<void> {
  await page.getByLabel('Distância (km)').fill('500');
  if (roundTrip) {
    await page.getByLabel('Ida e volta').check();
  }
  await page.getByLabel('Consumo (km/L)').fill('12,5');
  await page.getByLabel('Preço do combustível (R$/L)').fill('6');
  await page.getByLabel('Pedágios (R$)').fill('30');
  await page.getByLabel('Passageiros').fill('2');
  await page.getByRole('button', { name: 'Calcular custo' }).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => {
    localStorage.clear();
  });
  await page.reload();
});

test('usuário simula uma viagem e vê o custo por pessoa', async ({ page }) => {
  await preencherSimulacao(page);
  const result = page.getByRole('region', { name: 'Resultado da simulação' });
  await expect(result).toContainText('R$ 270,00');
  await expect(result).toContainText('R$ 135,00');
});

test('a simulação aparece no histórico após recarregar a página', async ({ page }) => {
  await preencherSimulacao(page);
  await expect(page.getByRole('region', { name: 'Resultado da simulação' })).toBeVisible();
  await page.reload();
  const history = page.getByRole('region', { name: 'Últimas simulações' });
  await expect(history).toContainText('500 km');
});

test('mostra erro e não calcula com distância vazia', async ({ page }) => {
  await page.getByRole('button', { name: 'Calcular custo' }).click();
  await expect(page.getByText('Informe a distância.')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Resultado da simulação' })).toHaveCount(0);
});

test('ida e volta dobra distância e pedágios', async ({ page }) => {
  await preencherSimulacao(page, true);
  const result = page.getByRole('region', { name: 'Resultado da simulação' });
  // 1000 km / 12,5 = 80 L x 6 = 480 + pedágios 60 = 540; por pessoa 270
  await expect(result).toContainText('R$ 540,00');
  await expect(result).toContainText('R$ 270,00');
});
