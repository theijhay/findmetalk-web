import type { InstallPromptEligibilityInput } from "@/lib/pwa";

/**
 * Fixtures for `/preview` only for the PWA install prompt and identity showcase.
 * Never import this file into production layouts or InstallPrompt.
 */

export const INSTALL_PROMPT_ANDROID_FIXTURE: InstallPromptEligibilityInput = {
  completedSuccessfulCalls: 1,
  alreadyPrompted: false,
  isStandalone: false,
  platform: "chromium",
};

export const INSTALL_PROMPT_IOS_FIXTURE: InstallPromptEligibilityInput = {
  completedSuccessfulCalls: 1,
  alreadyPrompted: false,
  isStandalone: false,
  platform: "ios_safari",
};

export const INSTALL_PROMPT_BEFORE_FIRST_CALL_FIXTURE: InstallPromptEligibilityInput = {
  completedSuccessfulCalls: 0,
  alreadyPrompted: false,
  isStandalone: false,
  platform: "chromium",
};

export const INSTALL_PROMPT_INSTALLED_FIXTURE: InstallPromptEligibilityInput = {
  completedSuccessfulCalls: 3,
  alreadyPrompted: true,
  isStandalone: true,
  platform: "standalone",
};
