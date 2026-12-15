export async function clearRecentlyViewed(request, auth) {
    const response = await request.delete('/api/v1/recently-viewed', {
        headers: { Authorization: `Bearer ${auth.token}` },
    });
    if (response.status() !== 204) {
        throw new Error(`Recently viewed cleanup failed with status ${response.status()}: ${await response.text()}`);
    }
}

export async function getRecentlyViewedIds(request, auth) {
    const response = await request.get('/api/v1/recently-viewed', {
        headers: { Authorization: `Bearer ${auth.token}` },
    });
    if (response.status() !== 200) {
        throw new Error(`Recently viewed snapshot failed with status ${response.status()}: ${await response.text()}`);
    }
    return (await response.json()).items.map((advertisement) => advertisement.id);
}

export async function restoreRecentlyViewed(request, auth, ids) {
    await clearRecentlyViewed(request, auth);
    for (const id of [...ids].reverse()) {
        const response = await request.post('/api/v1/recently-viewed', {
            headers: { Authorization: `Bearer ${auth.token}` },
            data: { advertisement_id: id },
        });
        if (response.status() !== 204) {
            throw new Error(`Recently viewed restore failed for ${id}: status ${response.status()}: ${await response.text()}`);
        }
    }
}
