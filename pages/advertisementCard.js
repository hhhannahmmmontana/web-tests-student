export class AdvertisementCard {
    constructor(page, id) {
        this.root = page.locator('[data-marker="advertisement-card"]').filter({
            has: page.locator(`a[href="/advertisements/${id}"]`),
        });
        this.title = this.root.locator('[data-marker="ad-card-title"]');
        this.favoriteButton = this.root.locator('[data-marker="favorite-button"]');
        this.link = this.root.locator(`a[href="/advertisements/${id}"]`);
    }

    async open() {
        await this.link.click();
    }

    async toggleFavorite() {
        await this.favoriteButton.click();
    }
}
