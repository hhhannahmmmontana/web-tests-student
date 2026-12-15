import { randomUUID } from 'node:crypto';
import { test, expect } from '../../fixtures/auth.fixture.js';
import { MainPage } from '../../pages/mainPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

async function prepareAd(ads) {
    const title = `qa-${randomUUID()}`;
    return ads.create({ title, description: `Описание ${title}` });
}

async function addFromCatalog(main, advertisement) {
    await main.open();
    await main.search(advertisement.title);
    const card = main.card(advertisement.id);
    await expect(card.title).toHaveText(advertisement.title);
    await card.toggleFavorite();
    await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'true');
}

test('F1: у нового гостя избранное пусто', async ({ page }) => {
    const favorites = new FavoritesPage(page);
    await favorites.open();

    await expect(favorites.heading).toHaveText('Избранное');
    await expect(favorites.emptyMessage).toBeVisible();
    await expect(favorites.cards).toHaveCount(0);
});

test('F2: добавленное объявление видно в избранном', async ({ page, ads }) => {
    const advertisement = await prepareAd(ads);
    const main = new MainPage(page);
    const favorites = new FavoritesPage(page);

    await addFromCatalog(main, advertisement);
    await main.openFavorites();
    const card = favorites.card(advertisement.id);
    await expect(card.title).toHaveText(advertisement.title);
    await expect(card.link).toHaveAttribute('href', `/advertisements/${advertisement.id}`);
    await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'true');
});

test('F3: избранное сохраняется после обновления', async ({ page, ads }) => {
    const advertisement = await prepareAd(ads);
    const main = new MainPage(page);
    const favorites = new FavoritesPage(page);

    await addFromCatalog(main, advertisement);
    await main.openFavorites();
    await favorites.reload();
    const card = favorites.card(advertisement.id);
    await expect(card.title).toHaveText(advertisement.title);
    await expect(card.favoriteButton, 'После обновления сердечко должно остаться выбранным').toHaveAttribute('aria-pressed', 'true');
});

test('F4: удаление из избранного сбрасывает сердечко в каталоге', async ({ page, ads }) => {
    const advertisement = await prepareAd(ads);
    const main = new MainPage(page);
    const favorites = new FavoritesPage(page);

    await addFromCatalog(main, advertisement);
    await main.openFavorites();
    await favorites.card(advertisement.id).toggleFavorite();
    await expect(favorites.card(advertisement.id).root).toHaveCount(0);
    await expect(favorites.cards).toHaveCount(0);
    await expect(favorites.emptyMessage).toBeVisible();

    await main.open();
    await main.search(advertisement.title);
    await expect(main.card(advertisement.id).favoriteButton).toHaveAttribute('aria-pressed', 'false');
});

test('F5: поиск без совпадений не удаляет два объявления', async ({ page, ads }) => {
    const first = await prepareAd(ads);
    const second = await prepareAd(ads);
    const main = new MainPage(page);
    const favorites = new FavoritesPage(page);

    await addFromCatalog(main, first);
    await addFromCatalog(main, second);
    await main.openFavorites();
    await expect(favorites.card(first.id).title).toHaveText(first.title);
    await expect(favorites.card(second.id).title).toHaveText(second.title);

    await favorites.search(`no-match-${randomUUID()}`);
    await expect(favorites.cards).toHaveCount(0);
    await expect(favorites.emptyMessage).toBeVisible();

    await favorites.clearSearch();
    for (const advertisement of [first, second]) {
        const card = favorites.card(advertisement.id);
        await expect(card.title).toHaveText(advertisement.title);
        await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'true');
    }
});
