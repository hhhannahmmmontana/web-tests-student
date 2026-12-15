import { BasePage } from './basePage.js';

export class RecentlyViewedPage extends BasePage {
    constructor(page) {
        super(page);
        this.heading = page.getByRole('heading', { name: 'Недавно просмотренные' });
        this.cards = page.locator('[data-marker="advertisement-card"]');
        this.cardTitles = this.cards.locator('[data-marker="ad-card-title"]');
        this.emptyMessage = page.getByText('Вы ещё не смотрели объявления', { exact: true });
        this.clearButton = page.locator('[data-marker="recently-viewed-clear-button"]');
        this.sortButton = page.locator('[data-marker="recently-viewed-sort-button"]');
    }

    async open() {
        await super.open('/recently-viewed');
    }

    async clear() {
        await this.clearButton.click();
    }

    async toggleSort() {
        await this.sortButton.click();
    }
}
