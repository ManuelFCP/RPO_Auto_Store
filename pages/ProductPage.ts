import { Page, expect } from '@playwright/test';

export class ProductPage {
  constructor(private page: Page) {}

  async goToAccessories() {
    await this.page.getByRole('link', { name: 'Accessories' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  async selectFirstProduct() {
    await this.page.locator('.product').first().click();
    await this.page.waitForLoadState('networkidle');
  }

  async changeQuantityTo5() {
    const qtyInput = this.page.getByLabel('Quantity');
    // fill and blur to trigger any update
    await qtyInput.fill('5');
    await qtyInput.press('Tab');
    // optionally verify it changed
    await expect(qtyInput).toHaveValue('5');
  }

  async addToCart() {
    await this.page.getByRole('button', { name: 'Add to cart' }).click();
    // simply click; validation happens in validateCartModal or in the cart page
  }

  async validateCartModal(quantity: string) {
    // 1. Esperar a que el modal de confirmación aparezca
    const modal = this.page.locator('#blockcart-modal');
    await modal.waitFor({ state: 'visible', timeout: 8000 });

    // 2. Validar la cantidad dentro del modal (suele decir "Quantity: 5")
    const quantityInModal = modal.locator('.product-quantity strong');
    await expect(quantityInModal).toHaveText(quantity);

    // 3. Hacer clic en el botón "Proceed to checkout" del MODAL
    // Este es el primer "Proceed to checkout" de los tres que hay en el flujo
    await modal.getByRole('link', { name: 'Proceed to checkout' }).click();
    
    await this.page.waitForLoadState('networkidle');
  }

  async getProductPrice(): Promise<number> {
    const priceText = await this.page.locator('.current-price').textContent();
    return parseFloat(priceText?.replace('$', '') || '0');
  }
}