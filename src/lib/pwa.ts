/**
 * Pure PWA identity, iOS splash screen definitions, and install-prompt timing
 * rules (Spec 7.1 step 8, Spec 9.6).
 *
 * Kept free of imports so the Node test runner can load it directly.
 */

export const INSTALL_PROMPT_SEEN_KEY = "fmt_install_prompt_seen";

export type InstallPlatform =
  | "chromium"
  | "ios_safari"
  | "standalone"
  | "unsupported";

export interface InstallPromptEligibilityInput {
  readonly completedSuccessfulCalls: number;
  readonly alreadyPrompted: boolean;
  readonly isStandalone: boolean;
  readonly platform: InstallPlatform;
}

export interface PwaIconSpec {
  readonly src: string;
  readonly sizes: string;
  readonly type: string;
  readonly purpose?: "any" | "maskable";
}

export interface IosSplashSpec {
  readonly url: string;
  readonly media: string;
  readonly theme: "light" | "dark";
  readonly label: string;
}

export const PWA_MANIFEST_ICONS: readonly PwaIconSpec[] = [
  {
    src: "/icons/icon-192x192.png",
    sizes: "192x192",
    type: "image/png",
    purpose: "any",
  },
  {
    src: "/icons/icon-512x512.png",
    sizes: "512x512",
    type: "image/png",
    purpose: "any",
  },
  {
    src: "/icons/icon-maskable-192x192.png",
    sizes: "192x192",
    type: "image/png",
    purpose: "maskable",
  },
  {
    src: "/icons/icon-maskable-512x512.png",
    sizes: "512x512",
    type: "image/png",
    purpose: "maskable",
  },
  {
    src: "/icons/icon.svg",
    sizes: "any",
    type: "image/svg+xml",
    purpose: "any",
  },
];

export const IOS_SPLASH_SCREENS: readonly IosSplashSpec[] = [
  {
    url: "/splash/splash-light-750x1334.png",
    media:
      "(prefers-color-scheme: light) and (device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2)",
    theme: "light",
    label: "iPhone SE / 8 (light)",
  },
  {
    url: "/splash/splash-dark-750x1334.png",
    media:
      "(prefers-color-scheme: dark) and (device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2)",
    theme: "dark",
    label: "iPhone SE / 8 (dark)",
  },
  {
    url: "/splash/splash-light-1170x2532.png",
    media:
      "(prefers-color-scheme: light) and (device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3)",
    theme: "light",
    label: "iPhone 12 / 13 / 14 (light)",
  },
  {
    url: "/splash/splash-dark-1170x2532.png",
    media:
      "(prefers-color-scheme: dark) and (device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3)",
    theme: "dark",
    label: "iPhone 12 / 13 / 14 (dark)",
  },
  {
    url: "/splash/splash-light-1179x2556.png",
    media:
      "(prefers-color-scheme: light) and (device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3)",
    theme: "light",
    label: "iPhone 14 Pro / 15 / 16 (light)",
  },
  {
    url: "/splash/splash-dark-1179x2556.png",
    media:
      "(prefers-color-scheme: dark) and (device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3)",
    theme: "dark",
    label: "iPhone 14 Pro / 15 / 16 (dark)",
  },
  {
    url: "/splash/splash-light-1284x2778.png",
    media:
      "(prefers-color-scheme: light) and (device-width: 428px) and (device-height: 926px) and (-webkit-device-pixel-ratio: 3)",
    theme: "light",
    label: "iPhone Pro Max (light)",
  },
  {
    url: "/splash/splash-dark-1284x2778.png",
    media:
      "(prefers-color-scheme: dark) and (device-width: 428px) and (device-height: 926px) and (-webkit-device-pixel-ratio: 3)",
    theme: "dark",
    label: "iPhone Pro Max (dark)",
  },
  {
    url: "/splash/splash-light-1640x2360.png",
    media:
      "(prefers-color-scheme: light) and (device-width: 820px) and (device-height: 1180px) and (-webkit-device-pixel-ratio: 2)",
    theme: "light",
    label: "iPad (light)",
  },
  {
    url: "/splash/splash-dark-1640x2360.png",
    media:
      "(prefers-color-scheme: dark) and (device-width: 820px) and (device-height: 1180px) and (-webkit-device-pixel-ratio: 2)",
    theme: "dark",
    label: "iPad (dark)",
  },
];

/**
 * Spec 7.1 step 8: Offer "Install the app" ONCE, after the first successful
 * call, and NEVER before.
 */
export function shouldOfferInstallPrompt(
  state: InstallPromptEligibilityInput,
): boolean {
  if (state.isStandalone) return false;
  if (state.alreadyPrompted) return false;
  if (state.completedSuccessfulCalls < 1) return false;
  return state.platform === "chromium" || state.platform === "ios_safari";
}

/**
 * Detects how the current browser handles PWA installation.
 */
export function detectInstallPlatform(options: {
  readonly userAgent: string;
  readonly isStandalone: boolean;
  readonly hasDeferredPrompt: boolean;
}): InstallPlatform {
  if (options.isStandalone) return "standalone";
  const ua = options.userAgent.toLowerCase();
  const isIos = /iphone|ipad|ipod/.test(ua);
  const isSafari = /safari/.test(ua) && !/crios|fxios|edgios|opios/.test(ua);
  if (isIos && isSafari) return "ios_safari";
  if (options.hasDeferredPrompt) return "chromium";
  return "unsupported";
}
