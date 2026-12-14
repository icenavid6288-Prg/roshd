import fs from 'node:fs';
import path from 'node:path';
import { chromium, defineConfig } from '@playwright/test';

/**
 * Resolves a usable Chromium binary across standard local Playwright installs and
 * containerized headless-shell environments (e.g. `/ms-playwright/chromium_headless_shell-*`).
 */
function resolveChromiumExecutablePath(): string | undefined {
    const explicit = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
    if (explicit && fs.existsSync(explicit)) {
        return explicit;
    }

    try {
        const defaultPath = chromium.executablePath();
        if (defaultPath && fs.existsSync(defaultPath)) {
            return defaultPath;
        }
    } catch {
        // Fall through to browser directory discovery
    }

    const browsersRoot = process.env.PLAYWRIGHT_BROWSERS_PATH || '/ms-playwright';
    if (!fs.existsSync(browsersRoot)) {
        return undefined;
    }

    try {
        const entries = fs.readdirSync(browsersRoot);
        for (const entry of entries) {
            const fullChrome = path.join(browsersRoot, entry, 'chrome-linux64', 'chrome');
            if (entry.startsWith('chromium-') && fs.existsSync(fullChrome)) {
                return fullChrome;
            }
        }
        for (const entry of entries) {
            const headlessShell = path.join(
                browsersRoot,
                entry,
                'chrome-headless-shell-linux64',
                'chrome-headless-shell',
            );
            if (entry.startsWith('chromium_headless_shell-') && fs.existsSync(headlessShell)) {
                return headlessShell;
            }
        }
    } catch {
        // Fall back to Playwright default resolution
    }

    return undefined;
}

const executablePath = resolveChromiumExecutablePath();
const baseURL = process.env.SMOKE_BASE_URL ?? 'http://127.0.0.1:3000';

export default defineConfig({
    testDir: './tests/e2e',
    timeout: 60_000,
    expect: {
        timeout: 15_000,
    },
    fullyParallel: false,
    workers: 1,
    reporter: [['list']],
    use: {
        baseURL,
        locale: 'fa-IR',
        headless: true,
        launchOptions: executablePath ? { executablePath } : undefined,
    },
});
