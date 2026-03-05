import { Page, expect } from '@playwright/test';

export class AccountPage {
  constructor(private page: Page) {}

  async goToHome() {
    await this.page.goto('https://teststore.automationtesting.co.uk/index.php');
    await this.page.waitForLoadState('networkidle');
  }

  async goToSignIn() {
    // use exact match to avoid picking up links with icon text
    await this.page.getByRole('link', { name: 'Sign in', exact: true }).click();
    await this.page.waitForLoadState('networkidle');
  }

  async createAccount(email: string) {
    // Nota: En esta web, primero haces clic en el enlace de crear cuenta
    // y LUEGO llenas el email en el formulario siguiente.
    await this.page.getByRole('link', { name: 'No account? Create one here' }).click();
    // Esperamos a que cargue el formulario de registro
    await this.page.waitForLoadState('networkidle');
    // email field will be handled in fillRegistrationForm
    await this.page.getByLabel('Email').fill(email);
  }

  async validateUserLoggedIn(firstName: string, lastName: string) {
    // 1. Esperar a que la página cargue completamente tras el registro
    await this.page.waitForLoadState('networkidle');

    // 2. Buscamos el nombre dentro del contenedor de información del usuario
    // Usamos una expresión regular para que no importe si hay espacios de más o mayúsculas
    const userAccountLink = this.page.locator('.user-info a.account');
    
    await expect(userAccountLink).toBeVisible({ timeout: 10000 });
    await expect(userAccountLink).toContainText(`${firstName} ${lastName}`, { ignoreCase: true });
  }

  async fillRegistrationForm(userData: { firstName: string; lastName: string; email: string; password: string; }) {
    // Seleccionar Social Title (Mr. / Mrs.) si existe
    const mrRadio = this.page.getByLabel('Mr.');
    if (await mrRadio.count() > 0) {
      await mrRadio.check();
    }

    // Campos obligatorios
    await this.page.getByLabel('First name').fill(userData.firstName);
    await this.page.getByLabel('Last name').fill(userData.lastName);
    // email field might already be filled by createAccount
    await this.page.getByLabel('Email').fill(userData.email);
    await this.page.getByLabel('Password').fill(userData.password);
    // algunos formularios piden confirmar contraseña o fechas
    const confirmPwd = this.page.getByLabel('Confirm password');
    if (await confirmPwd.count() > 0) {
      await confirmPwd.fill(userData.password);
    }

    // Birthdate opcional - ejemplo
    const birth = this.page.getByLabel('Birthdate');
    if (await birth.count() > 0) {
      await birth.fill('05/31/1990');
    }

    // Checkboxes de política y privacidad
    const gdpr = this.page.locator('input[name="psgdpr"]');
    if (await gdpr.count() > 0) {
      await gdpr.check();
    }
    const privacy = this.page.locator('input[name="customer_privacy"]');
    if (await privacy.count() > 0) {
      await privacy.check();
    }

    // Click en Save (o Create account si ese es el texto)
    const saveBtn = this.page.getByRole('button', { name: 'Save' });
    if (await saveBtn.count() > 0) {
      await saveBtn.click();
    } else {
      await this.page.getByRole('button', { name: 'Create account' }).click();
    }
    await this.page.waitForLoadState('networkidle');
  }
}