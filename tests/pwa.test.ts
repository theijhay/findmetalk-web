import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

import {
  detectInstallPlatform,
  IOS_SPLASH_SCREENS,
  PWA_MANIFEST_ICONS,
  shouldOfferInstallPrompt,
} from "../src/lib/pwa.ts";

const ROOT = path.resolve(import.meta.dirname, "..");

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

test("Spec 7.1 step 8: install prompt is offered ONCE after the first successful call and never before", () => {
  assert.equal(
    shouldOfferInstallPrompt({
      completedSuccessfulCalls: 0,
      alreadyPrompted: false,
      isStandalone: false,
      platform: "chromium",
    }),
    false,
    "Must never prompt before the first successful call",
  );
  assert.equal(
    shouldOfferInstallPrompt({
      completedSuccessfulCalls: 1,
      alreadyPrompted: false,
      isStandalone: false,
      platform: "chromium",
    }),
    true,
  );
  assert.equal(
    shouldOfferInstallPrompt({
      completedSuccessfulCalls: 1,
      alreadyPrompted: false,
      isStandalone: false,
      platform: "ios_safari",
    }),
    true,
  );
  assert.equal(
    shouldOfferInstallPrompt({
      completedSuccessfulCalls: 2,
      alreadyPrompted: true,
      isStandalone: false,
      platform: "chromium",
    }),
    false,
    "Must only offer once",
  );
  assert.equal(
    shouldOfferInstallPrompt({
      completedSuccessfulCalls: 2,
      alreadyPrompted: false,
      isStandalone: true,
      platform: "standalone",
    }),
    false,
    "Must not prompt when already installed",
  );
});

test("Spec 9.6: detectInstallPlatform distinguishes standalone, iOS Safari, Chromium and unsupported", () => {
  assert.equal(
    detectInstallPlatform({
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 15_4 like Mac OS X) Safari/604.1",
      isStandalone: true,
      hasDeferredPrompt: false,
    }),
    "standalone",
  );
  assert.equal(
    detectInstallPlatform({
      userAgent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 15_4 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1",
      isStandalone: false,
      hasDeferredPrompt: false,
    }),
    "ios_safari",
  );
  assert.equal(
    detectInstallPlatform({
      userAgent:
        "Mozilla/5.0 (Linux; Android 11; Pixel 4) AppleWebKit/537.36 Chrome/111.0.0.0 Mobile Safari/537.36",
      isStandalone: false,
      hasDeferredPrompt: true,
    }),
    "chromium",
  );
  assert.equal(
    detectInstallPlatform({
      userAgent: "Mozilla/5.0 (X11; Linux x86_64) Gecko/20100101 Firefox/120.0",
      isStandalone: false,
      hasDeferredPrompt: false,
    }),
    "unsupported",
  );
});

test("Spec 9.6: manifest icons (any + maskable), Apple touch icon, favicon and iOS splash screens exist and are valid", () => {
  const purposes = new Set(PWA_MANIFEST_ICONS.map((icon) => icon.purpose));
  assert.ok(purposes.has("any"));
  assert.ok(purposes.has("maskable"));

  for (const icon of PWA_MANIFEST_ICONS) {
    const abs = path.join(ROOT, "public", icon.src.replace(/^\//, ""));
    assert.ok(existsSync(abs), `Missing icon asset ${icon.src}`);
    if (icon.type === "image/png") {
      const buf = readFileSync(abs);
      assert.ok(buf.subarray(0, 8).equals(PNG_MAGIC), `${icon.src} is not a valid PNG`);
    }
  }

  for (const extra of ["/icons/favicon-32x32.png", "/icons/apple-touch-icon.png"]) {
    const abs = path.join(ROOT, "public", extra.replace(/^\//, ""));
    assert.ok(existsSync(abs), `Missing ${extra}`);
    assert.ok(readFileSync(abs).subarray(0, 8).equals(PNG_MAGIC));
  }

  const themes = new Set(IOS_SPLASH_SCREENS.map((s) => s.theme));
  assert.ok(themes.has("light"));
  assert.ok(themes.has("dark"));
  for (const splash of IOS_SPLASH_SCREENS) {
    const abs = path.join(ROOT, "public", splash.url.replace(/^\//, ""));
    assert.ok(existsSync(abs), `Missing splash screen ${splash.url}`);
    assert.ok(readFileSync(abs).subarray(0, 8).equals(PNG_MAGIC));
  }

  const installPromptSource = readFileSync(
    path.join(ROOT, "src/features/pwa/components/install-prompt.tsx"),
    "utf8",
  );
  assert.doesNotMatch(installPromptSource, /from\s+["'][^"']*fixtures["']/);
});
