import { createReadStream } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const defaultPhotoPath = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

export async function createAdvertisement(request, auth, {
    title = `RV-${randomUUID()}`,
    description,
    price = 5000,
    quantity = 1,
    photoPath = defaultPhotoPath,
} = {}) {
    const finalDescription = description ?? `Recently viewed test advertisement ${title}`;
    if (!auth?.token || !auth?.user?.id || !title || !finalDescription) {
        throw new Error('Для создания объявления нужны token, user.id, title и description');
    }

    const response = await request.post('/api/v1/advertisement', {
        headers: { Authorization: `Bearer ${auth.token}` },
        multipart: {
            title,
            description: finalDescription,
            price: String(price),
            quantity: String(quantity),
            photos: createReadStream(photoPath),
        },
    });

    if (response.status() !== 201) {
        throw new Error(`Создание объявления: HTTP ${response.status()}: ${await response.text()}`);
    }

    const advertisement = await response.json();
    if (!advertisement.id) {
        throw new Error('Ответ создания объявления не содержит id');
    }
    return advertisement;
}

export async function deleteAdvertisement(request, auth, id) {
    if (!auth?.token || !auth?.user?.id || !id) {
        throw new Error('Для удаления объявления нужны token, user.id и id объявления');
    }

    const headers = { Authorization: `Bearer ${auth.token}` };
    const advertisementResponse = await request.get('/api/v1/advertisement', {
        headers,
        params: { id },
    });

    if (advertisementResponse.status() === 404) {
        return false;
    }
    if (advertisementResponse.status() !== 200) {
        throw new Error(`Проверка владельца объявления ${id}: HTTP ${advertisementResponse.status()}: ${await advertisementResponse.text()}`);
    }

    const advertisement = await advertisementResponse.json();
    if (advertisement.user_id !== auth.user.id) {
        throw new Error(`Объявление ${id} принадлежит другому пользователю; удаление отменено`);
    }

    const deleteResponse = await request.delete('/api/v1/advertisement', {
        headers,
        params: { id },
    });
    if (deleteResponse.status() === 404) {
        return false;
    }
    if (deleteResponse.status() !== 204) {
        throw new Error(`Удаление объявления ${id}: HTTP ${deleteResponse.status()}: ${await deleteResponse.text()}`);
    }
    return true;
}
