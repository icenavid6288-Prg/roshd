import test from 'node:test';
import assert from 'node:assert/strict';
import {
    extractFirstName,
    getWelcomeStorageKey,
    markFirstLoginWelcomeSeen,
    shouldShowFirstLoginWelcome,
} from './firstLoginWelcomeLogic';

function createMemoryStorage() {
    const data = new Map<string, string>();
    return {
        getItem(k: string) {
            return data.get(k) ?? null;
        },
        setItem(k: string, v: string) {
            data.set(k, v);
        },
    };
}

test('shouldShowFirstLoginWelcome shows on first login and hides after marking seen', () => {
    const storage = createMemoryStorage();
    assert.equal(
        shouldShowFirstLoginWelcome({ userId: 42, isFirstLogin: true, storage }),
        true
    );

    markFirstLoginWelcomeSeen(42, storage);
    assert.equal(
        shouldShowFirstLoginWelcome({ userId: 42, isFirstLogin: true, storage }),
        false
    );
});

test('shouldShowFirstLoginWelcome respects autostart=1 and welcome=1 overrides', () => {
    const storage = createMemoryStorage();
    assert.equal(
        shouldShowFirstLoginWelcome({
            userId: 1,
            isFirstLogin: true,
            search: '?autostart=1',
            storage,
        }),
        false
    );

    markFirstLoginWelcomeSeen(1, storage);
    assert.equal(
        shouldShowFirstLoginWelcome({
            userId: 1,
            isFirstLogin: false,
            search: '?welcome=1',
            storage,
        }),
        true
    );
});

test('shouldShowFirstLoginWelcome hides when server explicitly marks isFirstLogin false', () => {
    const storage = createMemoryStorage();
    assert.equal(
        shouldShowFirstLoginWelcome({ userId: 7, isFirstLogin: false, storage }),
        false
    );
});

test('getWelcomeStorageKey and extractFirstName normalize inputs cleanly', () => {
    assert.equal(
        getWelcomeStorageKey(10),
        'roshd_first_login_welcome_seen_v1:10'
    );
    assert.equal(
        getWelcomeStorageKey(null),
        'roshd_first_login_welcome_seen_v1:guest'
    );
    assert.equal(extractFirstName('نوید محمدی'), 'نوید');
    assert.equal(extractFirstName(''), 'دوست عزیز');
});
