import { BasePage } from "./basePage.js";
import { AdvertisementCard } from './advertisementCard.js';

export class MainPage extends BasePage {
    constructor(page) {
        super(page);
        this.searchInput = page.locator('[data-marker="search-input"]');
    }
    async openLogin() {
        await this.page.locator('[data-marker="login-button-desktop"]').click();
    }
    async openProfile() {
        await this.page.locator('[data-marker="user-menu-button"]').click();
        await this.page.locator('[data-marker="profile-link"]').click();
    }
    async openCreateAdvertisement() {
        await this.page.locator('[data-marker="create-ad-button-desktop"]').click();
    }
    async openFavorites() {
        await this.page.locator('[data-marker="favorites-link-guest"]').click();
    }
    async search(title) {
        await this.searchInput.fill(title);
    }
    card(id) {
        return new AdvertisementCard(this.page, id);
    }
}
