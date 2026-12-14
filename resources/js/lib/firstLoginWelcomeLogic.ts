export interface WelcomeVisibilityInput {
    userId?: string | number | null;
    isFirstLogin?: boolean;
    search?: string;
    storage?: Pick<Storage, 'getItem' | 'setItem'> | null;
}

export const WELCOME_STORAGE_PREFIX = 'roshd_first_login_welcome_seen_v1';

export function getWelcomeStorageKey(userId?: string | number | null): string {
    const normalizedId =
        userId !== undefined && userId !== null && String(userId).trim() !== ''
            ? String(userId).trim()
            : 'guest';
    return `${WELCOME_STORAGE_PREFIX}:${normalizedId}`;
}

export function shouldShowFirstLoginWelcome({
    userId,
    isFirstLogin,
    search = '',
    storage,
}: WelcomeVisibilityInput): boolean {
    if (search) {
        try {
            const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
            if (params.get('autostart') === '1' || params.get('skipWelcome') === '1') {
                return false;
            }
            if (params.get('welcome') === '1') {
                return true;
            }
        } catch {
            // Ignore malformed query string
        }
    }

    const key = getWelcomeStorageKey(userId);
    let alreadySeenLocally = false;
    try {
        alreadySeenLocally = storage?.getItem(key) === '1';
    } catch {
        alreadySeenLocally = false;
    }

    if (alreadySeenLocally) {
        return false;
    }

    // Show on initial login when server reports first login OR when user has not yet dismissed it
    if (isFirstLogin === false) {
        return false;
    }

    return true;
}

export function markFirstLoginWelcomeSeen(
    userId?: string | number | null,
    storage?: Pick<Storage, 'setItem'> | null
): void {
    const key = getWelcomeStorageKey(userId);
    try {
        storage?.setItem(key, '1');
    } catch {
        // Ignore storage quota errors
    }
}

export function extractFirstName(fullName?: string | null): string {
    const clean = (fullName || '').trim();
    if (!clean) return 'دوست عزیز';
    return clean.split(/\s+/)[0] || 'دوست عزیز';
}
