// Uses the Chrome installed on this PC (headless, own temporary profile). Set CHROME_PATH to override.
import { existsSync } from 'node:fs';
const found = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find((p) => p && existsSync(p));
if (!found) throw new Error('Chrome not found. Set CHROME_PATH.');
export const chromePath = found;
