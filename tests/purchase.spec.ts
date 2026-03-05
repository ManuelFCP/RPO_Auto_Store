import { test, expect } from '@playwright/test';
import { AccountPage } from '../pages/AccountPage';
import { ProductPage } from '../pages/ProductPage';
import { CheckoutPage } from '../pages/CheckoutPage';

test.describe('Purchase Flow', () => {
  test.setTimeout(120000);
  test('Complete purchase from account creation to order confirmation', async ({ page }) => {
    const accountPage = new AccountPage(page);
    const productPage = new ProductPage(page);
    const checkoutPage = new CheckoutPage(page);

    // Generate dynamic data
    // build random strings with letters only for name validation
    const randomLetters = () => {
      const chars = 'abcdefghijklmnopqrstuvwxyz';
      return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    };
    const timestamp = Date.now();
    const email = `test${timestamp}@example.com`;
    const firstName = `First${randomLetters()}`;
    const lastName = `Last${randomLetters()}`;
    const password = 'TestPass123!';

    // Step 1: Go to home and create account
    await accountPage.goToHome();
    await accountPage.goToSignIn();
    // click the "No account? Create one here" link and fill email
    await accountPage.createAccount(email);
    // complete form with all data and submit
    await accountPage.fillRegistrationForm({ firstName, lastName, email, password });
    await accountPage.validateUserLoggedIn(firstName, lastName);

    // Step 2: Go to Accessories and select product
    await productPage.goToAccessories();
    await productPage.selectFirstProduct();

    // Get product price
    const unitPrice = await productPage.getProductPrice();
    const quantity = 5;
    const expectedTotal = `$${(unitPrice * quantity).toFixed(2)}`;

    // Change quantity and add to cart
    await productPage.changeQuantityTo5();
    await productPage.addToCart();

    // Validate modal (quantity as string)
    await productPage.validateCartModal(quantity.toString());

    // Step 3: Proceed to checkout
    await checkoutPage.proceedToCheckout();

    // Fill address (address, city, state, zip, phone)
    await checkoutPage.fillAddressForm('123 Test St', 'Test City', 'Alabama', '12345', '1234567890');

    // Select shipping
    await checkoutPage.selectShippingMethod();

    // Select payment
    await checkoutPage.selectPaymentByCheck();

    // Accept terms and place order
    await checkoutPage.acceptTermsAndPlaceOrder();

    // Validate confirmation
    await checkoutPage.validateOrderConfirmed();
  });
});