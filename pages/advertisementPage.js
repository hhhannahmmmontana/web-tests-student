import { BasePage } from './basePage.js';

export class AdvertisementPage extends BasePage {
    constructor(page) {
        super(page);
        this.title = page.locator('[data-marker="ad-title"]');
        this.description = page.locator('[data-marker="ad-description"]');
        this.price = page.locator('[data-marker="ad-price"]');
        this.quantity = page.locator('[data-marker="ad-quantity"]');
        this.photos = page.locator('[data-marker="ad-detail-page"] img[alt*=" - фото "]');
        this.favoriteButton = page.locator('[data-marker="ad-detail-page"] [data-marker="favorite-button"]');
    }

    async open(id) {
        await super.open(`/advertisements/${id}`);
    }

    async openById(id) {
        await this.open(id);
    }

    async toggleFavorite() {
        await this.favoriteButton.click();
    }
}
