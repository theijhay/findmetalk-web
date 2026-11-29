import type {
  AudioDeviceOption,
  PrivacySettingsData,
  RecentPersonItem,
} from "@/lib/settings";

/**
 * Fixtures for `/preview` only, shaped exactly like the schemas in
 * findmetalk-api #18 (Privacy settings), #30 (Recents), #46 (Account deletion)
 * and #47 (Change email).
 *
 * Never import this file into production pages or Recents/Settings screens.
 */

export const RECENTS_LIST_FIXTURE: readonly RecentPersonItem[] = [
  {
    user_id: "f2a9d4c7-1b3e-4a6f-8d0c-5e7b9a1c3d62",
    display_name: "Tolu",
    avatar_id: "avatar_07",
    last_call_at: "2026-10-19T21:04:05Z",
    is_open: true,
  },
  {
    user_id: "a1c8e3b2-9d4f-4c7a-8b1e-2f6d0a9c4e71",
    display_name: "Ada",
    avatar_id: "avatar_02",
    last_call_at: "2026-10-18T19:30:00Z",
    is_open: false,
  },
  {
    user_id: "c4e7b2d9-3a5f-4e8c-9b2d-7a1f6e3c8d45",
    display_name: "Musa",
    avatar_id: "avatar_04",
    last_call_at: "2026-10-17T23:12:00Z",
    is_open: true,
  },
  {
    user_id: "e9a4d7c1-6b2e-4f5a-8c3d-1b7e9a4f2c68",
    display_name: "Amélie",
    avatar_id: "avatar_06",
    last_call_at: "2026-10-15T14:20:00Z",
    is_open: false,
  },
];

export const PRIVACY_SETTINGS_FIXTURE: PrivacySettingsData = {
  show_country: false,
  intent_visibility: "everyone",
  photo_visibility: "card",
  hide_recents: false,
};

export const AUDIO_DEVICES_FIXTURE: readonly AudioDeviceOption[] = [
  { deviceId: "default", label: "System default microphone", kind: "audioinput" },
  { deviceId: "mic-earbuds", label: "Bluetooth earbuds mic", kind: "audioinput" },
  { deviceId: "default", label: "System default speaker", kind: "audiooutput" },
  { deviceId: "spk-earbuds", label: "Bluetooth earbuds", kind: "audiooutput" },
];

export const SETTINGS_USER_EMAIL_FIXTURE = "ada@example.com";
