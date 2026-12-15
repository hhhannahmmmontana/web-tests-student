import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { test, expect } from '../../fixtures/auth.fixture.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { MyAdvertisementsPage } from '../../pages/myAdvertisementsPage.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { LoginPage } from '../../pages/loginPage.js';

const photoPath = fileURLToPath(new URL('../../assets/test-photo.png', import.meta.url));

function adData() {
    const title = `qa-${randomUUID()}`;
    return { title, description: `Описание ${title}`, price: 1234, quantity: 2, photoPath };
}

async function blockCreation(page) {
    const attempts = [];
    await page.route('**/api/v1/advertisement', (route) => {
        if (route.request().method() === 'POST') {
            attempts.push(route.request());
            return route.abort();
        }
        return route.continue();
    });
    return attempts;
}

test('C1: публикация видна в моих объявлениях, каталоге и карточке', async ({ authedPage, ads }) => {
    const main = new MainPage(authedPage);
    const profile = new ProfilePage(authedPage);
    const mine = new MyAdvertisementsPage(authedPage);
    const create = new CreateAdvertisementPage(authedPage);
    const detail = new AdvertisementPage(authedPage);
    const data = adData();

    await main.open();
    await main.openCreateAdvertisement();
    await create.fill(data);
    await expect(create.photoPreview).toBeVisible();

    const responsePromise = authedPage.waitForResponse((response) =>
        new URL(response.url()).pathname === '/api/v1/advertisement' &&
        response.request().method() === 'POST',
    );
    await create.submit();
    const response = await responsePromise;
    const created = await response.json();
    if (created.id) ads.register(created.id);
    expect(response.status(), 'Публикация должна вернуть 201').toBe(201);
    expect(created.id, 'Ответ публикации должен содержать ID').toBeTruthy();

    await expect(authedPage).toHaveURL(/\/my\/advertisements\/?$/);
    await main.openProfile();
    await profile.openMyAdvertisements();
    await expect(mine.card(created.id).title, 'Объявление должно быть в списке продавца').toHaveText(data.title);

    await main.open();
    await main.search(data.title);
    await expect(main.card(created.id).title, 'Объявление должно находиться по полному названию').toHaveText(data.title);
    await main.card(created.id).open();
    await expect(detail.title).toHaveText(data.title);
    await expect(detail.description).toHaveText(data.description);
    await expect(detail.price).toHaveText('1 234 ₽');
    await expect(detail.quantity).toHaveText('В наличии 2 шт.');
    await expect(detail.photos.first()).toBeVisible();
});

test('C2: пустая форма показывает обязательные поля', async ({ authedPage }) => {
    const create = new CreateAdvertisementPage(authedPage);
    await create.open();
    const attempts = await blockCreation(authedPage);
    await create.submit();

    await expect(create.form).toBeVisible();
    await expect(create.titleError).toHaveText('Введите название объявления');
    await expect(create.descriptionError).toHaveText('Добавьте описание');
    await expect(create.photoError).toHaveText('Загрузите хотя бы одну фотографию');
    expect(attempts, 'Пустая форма не должна отправлять POST').toHaveLength(0);
});

test('C3: гостя переводит со страницы публикации на вход', async ({ page }) => {
    await new CreateAdvertisementPage(page).open();
    await expect(page).toHaveURL(/\/auth\/login\/?$/);
    await expect(new LoginPage(page).heading).toBeVisible();
});

test('C4: цена выше максимума не отправляет объявление', async ({ authedPage }) => {
    const create = new CreateAdvertisementPage(authedPage);
    const data = { ...adData(), price: 1_000_001 };
    await create.open();
    await create.fill(data);
    const attempts = await blockCreation(authedPage);
    await create.submit();

    await expect(create.priceError).toHaveText('Цена не должна превышать 1 000 000 ₽');
    await expect(create.form).toBeVisible();
    await expect(create.title).toHaveValue(data.title);
    await expect(create.description).toHaveValue(data.description);
    await expect(create.price).toHaveValue(String(data.price));
    await expect(create.quantity).toHaveValue(String(data.quantity));
    await expect(create.photoPreview).toBeVisible();
    expect(attempts, 'Недопустимая цена не должна отправлять POST').toHaveLength(0);
});

test('C5: количество выше максимума не отправляет объявление', async ({ authedPage }) => {
    const create = new CreateAdvertisementPage(authedPage);
    const data = { ...adData(), quantity: 101 };
    await create.open();
    await create.fill(data);
    const attempts = await blockCreation(authedPage);
    await create.submit();

    await expect(create.quantityError).toHaveText('Количество не должно превышать 100');
    await expect(create.form).toBeVisible();
    await expect(create.title).toHaveValue(data.title);
    await expect(create.description).toHaveValue(data.description);
    await expect(create.price).toHaveValue(String(data.price));
    await expect(create.quantity).toHaveValue(String(data.quantity));
    await expect(create.photoPreview).toBeVisible();
    expect(attempts, 'Недопустимое количество не должно отправлять POST').toHaveLength(0);
});
