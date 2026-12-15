import { BasePage } from './basePage.js';

export class MyAdvertisementsPage extends BasePage {
    constructor(page) {
        super(page);
        this.heading = page.getByRole('heading', { name: 'Мои объявления' });
    }

    async open() {
        await super.open('/my/advertisements');
    }

    card(id) {
        const root = this.page.locator('[data-marker="my-ad-card"]').filter({
            has: this.page.locator(`a[href="/advertisements/${id}"]`),
        });
        return { root, title: root.locator('[data-marker="my-ad-card-title"]') };
    }
}
