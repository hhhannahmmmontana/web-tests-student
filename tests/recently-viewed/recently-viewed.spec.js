import { test, expect } from '../../fixtures/auth.fixture.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { RecentlyViewedPage } from '../../pages/recentlyViewedPage.js';

async function createAdvertisements(adManager, count) {
    return Promise.all(Array.from({ length: count }, () => adManager.create()));
}

async function viewAdvertisements(advertisementPage, advertisements) {
    for (const advertisement of advertisements) {
        await advertisementPage.openById(advertisement.id);
    }
}

test('RV1: новый гость видит пустую историю', async ({ page }) => {
    const recentlyViewedPage = new RecentlyViewedPage(page);

    await recentlyViewedPage.open();

    await expect(recentlyViewedPage.heading).toBeVisible();
    await expect(recentlyViewedPage.emptyMessage).toBeVisible();
    await expect(recentlyViewedPage.cards).toHaveCount(0);
});

test('RV2: просмотренные объявления показаны от нового к старому', async ({ page, adManager }) => {
    const advertisements = await createAdvertisements(adManager, 2);
    const advertisementPage = new AdvertisementPage(page);
    const recentlyViewedPage = new RecentlyViewedPage(page);

    await viewAdvertisements(advertisementPage, advertisements);
    await recentlyViewedPage.open();

    await expect(recentlyViewedPage.cardTitles).toHaveText([
        advertisements[1].title,
        advertisements[0].title,
    ]);
});

test('RV3: история гостя содержит не больше пяти последних объявлений', async ({ page, adManager }) => {
    const advertisements = await createAdvertisements(adManager, 6);
    const advertisementPage = new AdvertisementPage(page);
    const recentlyViewedPage = new RecentlyViewedPage(page);

    await viewAdvertisements(advertisementPage, advertisements);
    await recentlyViewedPage.open();

    await expect(recentlyViewedPage.cards).toHaveCount(5);
    await expect(recentlyViewedPage.cardTitles).toHaveText(
        advertisements.slice(1).reverse().map(advertisement => advertisement.title),
    );
    await expect(recentlyViewedPage.cardTitles.filter({ hasText: advertisements[0].title })).toHaveCount(0);
});

test('RV4: повторный просмотр не создаёт дубль и переносит карточку наверх', async ({ page, adManager }) => {
    const advertisements = await createAdvertisements(adManager, 2);
    const advertisementPage = new AdvertisementPage(page);
    const recentlyViewedPage = new RecentlyViewedPage(page);

    await viewAdvertisements(advertisementPage, [advertisements[0], advertisements[1], advertisements[0]]);
    await recentlyViewedPage.open();

    await expect(recentlyViewedPage.cards).toHaveCount(2);
    await expect(recentlyViewedPage.cardTitles).toHaveText([
        advertisements[0].title,
        advertisements[1].title,
    ]);
});

test('RV5: сортировка переключается со сначала новых на сначала старые', async ({ page, adManager }) => {
    const advertisements = await createAdvertisements(adManager, 2);
    const advertisementPage = new AdvertisementPage(page);
    const recentlyViewedPage = new RecentlyViewedPage(page);
    await viewAdvertisements(advertisementPage, advertisements);
    await recentlyViewedPage.open();
    await expect(recentlyViewedPage.cardTitles).toHaveText([
        advertisements[1].title,
        advertisements[0].title,
    ]);

    await recentlyViewedPage.toggleSort();

    await expect(recentlyViewedPage.sortButton).toHaveText('Сначала старые');
    await expect(recentlyViewedPage.cardTitles).toHaveText([
        advertisements[0].title,
        advertisements[1].title,
    ]);
});

test('RV6: очистка удаляет всю гостевую историю', async ({ page, adManager }) => {
    const [advertisement] = await createAdvertisements(adManager, 1);
    const advertisementPage = new AdvertisementPage(page);
    const recentlyViewedPage = new RecentlyViewedPage(page);
    await advertisementPage.openById(advertisement.id);
    await recentlyViewedPage.open();

    await recentlyViewedPage.clear();

    await expect(recentlyViewedPage.cards).toHaveCount(0);
    await expect(recentlyViewedPage.emptyMessage).toBeVisible();
});

test('RV7: гостевая история сохраняется после обновления страницы', async ({ page, adManager }) => {
    const [advertisement] = await createAdvertisements(adManager, 1);
    const advertisementPage = new AdvertisementPage(page);
    const recentlyViewedPage = new RecentlyViewedPage(page);
    await advertisementPage.openById(advertisement.id);
    await recentlyViewedPage.open();

    await page.reload();

    await expect(recentlyViewedPage.cardTitles).toHaveText([advertisement.title]);
});

test('RV8: авторизованный пользователь видит просмотренные объявления', async ({
    authedRecentlyViewedPage,
    adManager,
}) => {
    const advertisements = await createAdvertisements(adManager, 2);
    const advertisementPage = new AdvertisementPage(authedRecentlyViewedPage);
    const recentlyViewedPage = new RecentlyViewedPage(authedRecentlyViewedPage);

    await viewAdvertisements(advertisementPage, advertisements);
    await recentlyViewedPage.open();

    await expect(recentlyViewedPage.cardTitles).toHaveText([
        advertisements[1].title,
        advertisements[0].title,
    ]);
});

test('RV9: авторизованный пользователь очищает историю', async ({
    authedRecentlyViewedPage,
    adManager,
}) => {
    const [advertisement] = await createAdvertisements(adManager, 1);
    const advertisementPage = new AdvertisementPage(authedRecentlyViewedPage);
    const recentlyViewedPage = new RecentlyViewedPage(authedRecentlyViewedPage);
    await advertisementPage.openById(advertisement.id);
    await recentlyViewedPage.open();

    await recentlyViewedPage.clear();
    await authedRecentlyViewedPage.reload();

    await expect(recentlyViewedPage.cards).toHaveCount(0);
    await expect(recentlyViewedPage.emptyMessage).toBeVisible();
});
