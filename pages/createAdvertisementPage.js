import { BasePage } from './basePage.js';

export class CreateAdvertisementPage extends BasePage {
    constructor(page) {
        super(page);
        this.form = page.locator('[data-marker="create-ad-form"]');
        this.title = page.locator('[data-marker="title-input"]');
        this.description = page.locator('[data-marker="description-input"]');
        this.price = page.locator('[data-marker="price-input"]');
        this.photoInput = page.locator('[data-marker="photo-input"]');
        this.photoPreview = page.locator('[data-marker^="new-photo-preview-"]');
        this.quantityToggle = page.locator('[data-marker="quantity-toggle"]');
        this.quantity = page.locator('[data-marker="quantity-input"]');
        this.submitButton = page.locator('[data-marker="submit-button"]');
        this.titleError = page.locator('[data-marker="title-error"]');
        this.descriptionError = page.locator('[data-marker="description-error"]');
        this.photoError = page.locator('[data-marker="photo-error"]');
        this.priceError = page.locator('[data-marker="price-error"]');
        this.quantityError = page.locator('[data-marker="quantity-error"]');
    }

    async open() {
        await super.open('/advertisements/create');
    }

    async fill({ title, description, price, quantity, photoPath }) {
        await this.title.fill(title);
        await this.description.fill(description);
        await this.price.fill(String(price));
        await this.photoInput.setInputFiles(photoPath);
        if (quantity !== undefined) {
            await this.quantityToggle.click();
            await this.quantity.fill(String(quantity));
        }
    }

    async submit() {
        await this.submitButton.click();
    }
}
