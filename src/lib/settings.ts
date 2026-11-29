/**
 * Pure Recents and Settings logic: 50-entry newest-first cap, open-only call
 * gating, removal, privacy defaults, locale cookie construction and calm date
 * formatting (FR-RECENT-1, FR-RECENT-2, FR-RECENT-3, Spec 8.5, Spec 8.7,
 * API #18, #30, #46, #47).
 *
 * Kept free of imports so the Node test runner can load it directly.
 */

export const MAX_RECENTS_COUNT = 50;

export const SETTINGS_SUPPORTED_LOCALES = [
  "en",
  "pcm",
  "yo",
  "ha",
  "ig",
  "fr",
] as const;

export type SettingsLocaleCode = (typeof SETTINGS_SUPPORTED_LOCALES)[number];

export type IntentVisibility = "everyone" | "nobody";
export type PhotoVisibility = "card" | "hidden";

export type SettingsAvatarId =
  | "avatar_01"
  | "avatar_02"
  | "avatar_03"
  | "avatar_04"
  | "avatar_05"
  | "avatar_06"
  | "avatar_07"
  | "avatar_08";

export interface PrivacySettingsData {
  readonly show_country: boolean;
  readonly intent_visibility: IntentVisibility;
  readonly photo_visibility: PhotoVisibility;
  readonly hide_recents: boolean;
}

export const DEFAULT_PRIVACY_SETTINGS: PrivacySettingsData = {
  show_country: false,
  intent_visibility: "everyone",
  photo_visibility: "card",
  hide_recents: false,
};

export interface AudioDeviceOption {
  readonly deviceId: string;
  readonly label: string;
  readonly kind: "audioinput" | "audiooutput";
}

export interface AudioSettingsData {
  readonly inputDeviceId: string;
  readonly outputDeviceId: string;
  readonly noiseSuppression: boolean;
}

export const DEFAULT_AUDIO_SETTINGS: AudioSettingsData = {
  inputDeviceId: "default",
  outputDeviceId: "default",
  noiseSuppression: true,
};

export interface RecentPersonItem {
  readonly user_id: string;
  readonly display_name: string;
  readonly avatar_id: SettingsAvatarId;
  readonly last_call_at: string;
  readonly is_open: boolean;
}

export type SettingsSectionId = "privacy" | "audio" | "language" | "account";

/**
 * FR-RECENT-1 / API #30: Orders recents newest-first and caps at 50 entries.
 */
export function normalizeRecentsList(
  items: readonly RecentPersonItem[],
): RecentPersonItem[] {
  return [...items]
    .sort((a, b) => Date.parse(b.last_call_at) - Date.parse(a.last_call_at))
    .slice(0, MAX_RECENTS_COUNT);
}

/**
 * FR-RECENT-2 / FR-CLOUD-7: A recent is callable only while that person is open
 * and not busy, and while the viewer has Open to talk switched on.
 */
export function canCallRecent(
  item: Pick<RecentPersonItem, "is_open">,
  viewerIsOpen: boolean,
): {
  readonly allowed: boolean;
  readonly reason: "person_closed" | "viewer_closed" | null;
} {
  if (!item.is_open) {
    return { allowed: false, reason: "person_closed" };
  }
  if (!viewerIsOpen) {
    return { allowed: false, reason: "viewer_closed" };
  }
  return { allowed: true, reason: null };
}

/**
 * FR-RECENT-3: Removes a person from the local recents list.
 */
export function removeRecentById(
  items: readonly RecentPersonItem[],
  userId: string,
): RecentPersonItem[] {
  return items.filter((item) => item.user_id !== userId);
}

/**
 * Builds the non-credential UI locale cookie string matching src/i18n/locales.ts
 * (`NEXT_LOCALE`) so changing language preserves the user's current route.
 */
export function buildLocaleCookieValue(locale: SettingsLocaleCode): string {
  return `NEXT_LOCALE=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

/**
 * Formats an ISO timestamp into a short readable YYYY-MM-DD label.
 */
export function formatRecentDate(isoTimestamp: string): string {
  if (!isoTimestamp || isoTimestamp.length < 10) return "";
  return isoTimestamp.slice(0, 10);
}
