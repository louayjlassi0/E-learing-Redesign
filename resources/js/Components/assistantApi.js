function xsrfToken() {
    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

/** POST JSON to a Laravel route and return { ok, data } or { ok: false, message }. */
export async function postJson(url, body) {
    try {
        const res = await fetch(url, {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-XSRF-TOKEN': xsrfToken(),
            },
            body: JSON.stringify(body),
        });

        let data = null;
        try {
            data = await res.json();
        } catch (e) {
            data = null;
        }

        if (!res.ok) {
            if (res.status === 419) return { ok: false, message: 'Your session expired. Refresh the page and try again.' };
            if (res.status === 429 && !data?.message) return { ok: false, message: 'Too many requests. Wait a moment and try again.' };
            const first = data?.errors ? Object.values(data.errors)[0]?.[0] : null;
            return { ok: false, message: data?.message || first || 'Something went wrong. Please try again.' };
        }

        return { ok: true, data };
    } catch (e) {
        return { ok: false, message: 'No connection. Check your internet and try again.' };
    }
}
