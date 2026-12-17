import type { Locator, Page } from '@playwright/test';

export interface Buyer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

// Cubre los tres pasos del checkout: datos, resumen y confirmación.
export class CheckoutPage {
  readonly itemNames: Locator;
  readonly subtotal: Locator;
  readonly confirmationHeading: Locator;

  constructor(private readonly page: Page) {
    this.itemNames = page.getByTestId('inventory-item-name');
    this.subtotal = page.getByTestId('subtotal-label');
    this.confirmationHeading = page.getByRole('heading', { name: 'Thank you for your order!' });
  }

  async fillBuyerInfo({ firstName, lastName, postalCode }: Buyer): Promise<void> {
    await this.page.getByPlaceholder('First Name').fill(firstName);
    await this.page.getByPlaceholder('Last Name').fill(lastName);
    await this.page.getByPlaceholder('Zip/Postal Code').fill(postalCode);
    await this.page.getByRole('button', { name: 'Continue' }).click();
  }

  async finish(): Promise<void> {
    await this.page.getByRole('button', { name: 'Finish' }).click();
  }
}
