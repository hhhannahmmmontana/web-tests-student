import { randomUUID } from 'node:crypto';
import { test, expect } from '../../fixtures/auth.fixture.js';
import { baseURL, loadCredentials } from '../../configs/environment.js';
import { MainPage } from '../../pages/mainPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { RegistrationPage } from '../../pages/registrationPage.js';

test('A1: Пустая форма', async ({ page }) => {
    const mainPage = new MainPage(page);
    const loginPopup = new LoginPopupPage(page);

    await mainPage.open();
    await mainPage.openLogin();
    await loginPopup.submit();

    await expect(loginPopup.emailError).toHaveText('Email обязателен');
    await expect(loginPopup.passwordError).toHaveText('Пароль обязателен');
});

test('A2: Вход через API', async ({ authedPage }) => {
    const mainPage = new MainPage(authedPage);
    const profilePage = new ProfilePage(authedPage);
    const { email } = loadCredentials();

    await mainPage.open();
    await mainPage.openProfile();

    await expect(authedPage).toHaveURL(/\/my\/profile\/?$/);
    await expect(profilePage.email(email)).toBeVisible();
});

test('A3: Регистрация', async ({ page }) => {
    const mainPage = new MainPage(page);
    const loginPopup = new LoginPopupPage(page);
    const registrationPage = new RegistrationPage(page);
    const profilePage = new ProfilePage(page);
    const email = `qa-${randomUUID()}@example.com`;

    await mainPage.open();
    await mainPage.openLogin();
    await loginPopup.openRegistration();
    await expect(page).toHaveURL(/\/auth\/register\/?$/);
    await registrationPage.register({
      firstName: 'Test',
      lastName: 'User',
      email,
      password: 'Testboard123A!',
      birthdate: '1990-01-01',
    });

    await expect(page).toHaveURL(new URL('/', baseURL).href);
    await mainPage.openProfile();
    await expect(page).toHaveURL(/\/my\/profile\/?$/);
    await expect(profilePage.email(email)).toBeVisible();
});
