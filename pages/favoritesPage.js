import { BasePage } from './basePage.js';
import { AdvertisementCard } from './advertisementCard.js';

export class FavoritesPage extends BasePage {
    constructor(page) {
        super(page);
        this.heading = page.locator('[data-marker="favorites-title"]');
        this.emptyMessage = page.getByText('В избранном пока пусто', { exact: true });
        this.cards = page.locator('[data-marker="advertisement-card"]');
        this.searchInput = page.locator('[data-marker="favorites-search"]');
    }

    async open() {
        await super.open('/favorites');
    }

    card(id) {
        return new AdvertisementCard(this.page, id);
    }

    async search(query) {
        await this.searchInput.fill(query);
    }

    async clearSearch() {
        await this.searchInput.clear();
    }

    async reload() {
        await this.page.reload();
    }
}
