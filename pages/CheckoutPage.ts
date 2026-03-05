import { Page, expect } from '@playwright/test';

export class CheckoutPage {
  constructor(private page: Page) {}

  async proceedToCheckout() {
    // There might be multiple proceed buttons, click the first one in cart summary
    await this.page.getByRole('link', { name: 'Proceed to checkout' }).first().click();
    await this.page.waitForLoadState('networkidle');
  }

  async fillAddressForm(address: string, city: string, state: string, zip: string, phone: string) {
    // Rellenamos los campos que sí existen
    await this.page.fill('#field-address1', address);
    await this.page.fill('#field-city', city);
    
    // Seleccionar el Estado (Es un dropdown, asegúrate de usar selectOption)
    await this.page.locator('#field-id_state').selectOption({ label: state });
    
    await this.page.fill('#field-postcode', zip);
    
    // Solo existe un campo de teléfono, usualmente es este:
    await this.page.fill('#field-phone', phone);

    // PASO 15: Click en Continue
    // Usamos el nombre del botón de la sección de direcciones
    await this.page.locator('button[name="confirm-addresses"]').click();
  }

  async selectShippingMethod() {
    // Assume default or select first
    await this.page.getByRole('radio', { name: 'My carrier' }).check();
    await this.page.getByRole('button', { name: 'Continue' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  async selectPaymentByCheck() {
    await this.page.getByText('Pay by check').click();
    await this.page.waitForLoadState('networkidle');
  }

  async acceptTermsAndPlaceOrder() {
    await this.page.getByLabel('I agree to the terms of service').check();
    await this.page.getByRole('button', { name: 'Place order' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  async validateOrderConfirmed() {
    await expect(this.page.getByText('YOUR ORDER IS CONFIRMED')).toBeVisible();
  }
}