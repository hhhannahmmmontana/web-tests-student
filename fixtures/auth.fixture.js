import { test as base, expect } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { login, applyAuthToLocalStorage } from '../helpers/auth.js';
import { createAdvertisement, deleteAdvertisement } from '../helpers/advertisements.js';
import { clearRecentlyViewed, getRecentlyViewedIds, restoreRecentlyViewed } from '../helpers/recentlyViewed.js';

export const test = base.extend({
    auth: async ({ request }, use) => {
        await use(await login(request, loadCredentials()));
    },
    authSession: async ({ auth }, use) => {
        await use(auth);
    },
    authedPage: async ({ page, auth }, use) => {
        await applyAuthToLocalStorage(page, auth);
        await use(page);
    },
    authedRecentlyViewedPage: async ({ request, page, authSession }, use) => {
        const originalIds = await getRecentlyViewedIds(request, authSession);
        try {
            await clearRecentlyViewed(request, authSession);
            await applyAuthToLocalStorage(page, authSession);
            await use(page);
        } finally {
            await restoreRecentlyViewed(request, authSession, originalIds);
        }
    },
    ads: async ({ request, auth }, use) => {
        const ids = new Set();

        try {
            await use({
                create: async (data) => {
                    const advertisement = await createAdvertisement(request, auth, data);
                    ids.add(advertisement.id);
                    return advertisement;
                },
                register: (id) => {
                    if (!id) throw new Error('Нельзя зарегистрировать объявление без id');
                    ids.add(id);
                },
            });
        } finally {
            const results = await Promise.allSettled(
                [...ids].map((id) => deleteAdvertisement(request, auth, id)),
            );
            const errors = results
                .filter((result) => result.status === 'rejected')
                .map((result) => result.reason);
            if (errors.length) {
                throw new AggregateError(errors, 'Не удалось очистить объявления теста');
            }
        }
    },
    adManager: async ({ ads }, use) => {
        await use(ads);
    },
});
export { expect };
