"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import * as React from "react";

import { AppShell } from "@/components/layout/app-shell";
import { useAppearance } from "@/components/providers";
import {
  Banner,
  Button,
  Card,
  Chip,
  CodeInput,
  Dialog,
  Select,
  Switch,
  TextField,
} from "@/components/ui";
import { SITE } from "@/config/site";
import { validateEmailInput, validateOtpCode } from "@/lib/onboarding";
import {
  type AudioDeviceOption,
  type AudioSettingsData,
  buildLocaleCookieValue,
  DEFAULT_AUDIO_SETTINGS,
  DEFAULT_PRIVACY_SETTINGS,
  type IntentVisibility,
  type PhotoVisibility,
  type PrivacySettingsData,
  SETTINGS_SUPPORTED_LOCALES,
  type SettingsLocaleCode,
  type SettingsSectionId,
} from "@/lib/settings";

function writeLocaleCookie(locale: SettingsLocaleCode): void {
  if (typeof document === "undefined") return;
  document.cookie = buildLocaleCookieValue(locale);
}

export interface SettingsScreenProps {
  readonly userEmail?: string;
  readonly initialSection?: SettingsSectionId;
  readonly initialPrivacy?: PrivacySettingsData;
  readonly initialAudio?: AudioSettingsData;
  readonly audioDevices?: readonly AudioDeviceOption[];
  readonly initialEmailStep?: "idle" | "code";
  readonly initialDeleteDialogOpen?: boolean;
  readonly apiErrorCode?: string | null;
  readonly onUpdatePrivacy?: (patch: Partial<PrivacySettingsData>) => void;
  readonly onSignOut?: () => void;
  readonly onSignOutAll?: () => void;
  readonly onConfirmDeleteAccount?: (code: string) => void;
  readonly longCopy?: boolean;
  readonly embedded?: boolean;
}

/**
 * Settings screen covering Privacy (API #18), Notifications (Spec 8.7), Audio
 * devices & noise suppression, UI Language (6 languages without losing the
 * user's place), Appearance override, and Account (change email API #47,
 * delete account with code API #46, sign out & sign out everywhere API #12).
 */
export function SettingsScreen({
  userEmail = "",
  initialSection = "privacy",
  initialPrivacy = DEFAULT_PRIVACY_SETTINGS,
  initialAudio = DEFAULT_AUDIO_SETTINGS,
  audioDevices = [],
  initialEmailStep = "idle",
  initialDeleteDialogOpen = false,
  apiErrorCode = null,
  onUpdatePrivacy,
  onSignOut,
  onSignOutAll,
  onConfirmDeleteAccount,
  longCopy = false,
  embedded = false,
}: SettingsScreenProps) {
  const router = useRouter();
  const activeLocale = useLocale();
  const tSet = useTranslations("settings");
  const tLang = useTranslations("languages");
  const tCommon = useTranslations("common");
  const tErrors = useTranslations("errors");
  const { preference, setPreference } = useAppearance();

  const [section, setSection] =
    React.useState<SettingsSectionId>(initialSection);
  const [privacy, setPrivacy] =
    React.useState<PrivacySettingsData>(initialPrivacy);
  const [audio, setAudio] = React.useState<AudioSettingsData>(initialAudio);
  const [selectedLocale, setSelectedLocale] = React.useState<SettingsLocaleCode>(
    (SETTINGS_SUPPORTED_LOCALES as readonly string[]).includes(activeLocale)
      ? (activeLocale as SettingsLocaleCode)
      : "en",
  );
  const [localeSavedNotice, setLocaleSavedNotice] = React.useState(false);

  // Change email flow (API #47)
  const [emailStep, setEmailStep] = React.useState<"idle" | "code" | "done">(
    initialEmailStep,
  );
  const [newEmail, setNewEmail] = React.useState("");
  const [emailCode, setEmailCode] = React.useState("");
  const [emailLocalError, setEmailLocalError] = React.useState<string | null>(
    null,
  );

  // Sign out all & Delete account dialogs (API #12, #46)
  const [signOutAllOpen, setSignOutAllOpen] = React.useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(
    initialDeleteDialogOpen,
  );
  const [deleteCodeSent, setDeleteCodeSent] = React.useState(
    initialDeleteDialogOpen,
  );
  const [deleteCode, setDeleteCode] = React.useState("");
  const [deleteLocalError, setDeleteLocalError] = React.useState<string | null>(
    null,
  );

  const stretch = React.useCallback(
    (text: string) => {
      if (!longCopy) return text;
      const pad = text.slice(0, Math.max(6, Math.ceil(text.length * 0.4)));
      return `${text} (${pad})`;
    },
    [longCopy],
  );

  const patchPrivacy = (patch: Partial<PrivacySettingsData>) => {
    setPrivacy((prev) => ({ ...prev, ...patch }));
    onUpdatePrivacy?.(patch);
  };

  const handleSelectLanguage = (nextLocale: SettingsLocaleCode) => {
    setSelectedLocale(nextLocale);
    setLocaleSavedNotice(true);
    if (!embedded) {
      writeLocaleCookie(nextLocale);
      router.refresh();
    }
  };

  const inputDeviceOptions = React.useMemo(() => {
    const inputs = audioDevices.filter((d) => d.kind === "audioinput");
    if (inputs.length > 0) {
      return inputs.map((d) => ({ value: d.deviceId, label: d.label }));
    }
    return [{ value: "default", label: tSet("audio.defaultMicOption") }];
  }, [audioDevices, tSet]);

  const outputDeviceOptions = React.useMemo(() => {
    const outputs = audioDevices.filter((d) => d.kind === "audiooutput");
    if (outputs.length > 0) {
      return outputs.map((d) => ({ value: d.deviceId, label: d.label }));
    }
    return [{ value: "default", label: tSet("audio.defaultSpeakerOption") }];
  }, [audioDevices, tSet]);

  const translatedApiError = React.useMemo(() => {
    if (!apiErrorCode) return null;
    return tErrors.has(apiErrorCode)
      ? tErrors(apiErrorCode, { appName: SITE.name })
      : tErrors("unknown");
  }, [apiErrorCode, tErrors]);

  return (
    <AppShell inlinePreview={embedded} surface="settings" activeTab="settings">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        <header className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-bold text-ink break-words">
            {stretch(tSet("title"))}
          </h1>
          <p className="text-sm text-ink-secondary break-words">
            {stretch(tSet("subtitle"))}
          </p>
        </header>

        {/* Section switcher */}
        <div
          role="group"
          aria-label={tSet("sectionsAriaLabel")}
          className="flex flex-wrap gap-2"
        >
          {(["privacy", "audio", "language", "account"] as const).map((tab) => (
            <Chip
              key={tab}
              selected={section === tab}
              onClick={() => setSection(tab)}
            >
              {stretch(tSet(`tabs.${tab}`))}
            </Chip>
          ))}
        </div>

        {/* PRIVACY & NOTIFICATIONS (API #18, Spec 8.7) */}
        {section === "privacy" ? (
          <div className="flex flex-col gap-4">
            <Card className="flex flex-col gap-5">
              <h2 className="text-base font-semibold text-ink break-words">
                {stretch(tSet("privacy.heading"))}
              </h2>

              <Switch
                checked={privacy.show_country}
                onCheckedChange={(val) => patchPrivacy({ show_country: val })}
                label={stretch(tSet("privacy.showCountryLabel"))}
                description={stretch(tSet("privacy.showCountryHint"))}
                onLabel={tCommon("on")}
                offLabel={tCommon("off")}
              />

              <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
                <Select
                  label={stretch(tSet("privacy.intentVisibilityLabel"))}
                  options={[
                    { value: "everyone", label: tSet("privacy.intentEveryone") },
                    { value: "nobody", label: tSet("privacy.intentNobody") },
                  ]}
                  value={privacy.intent_visibility}
                  onChange={(e) =>
                    patchPrivacy({
                      intent_visibility: e.target.value as IntentVisibility,
                    })
                  }
                />
                <Select
                  label={stretch(tSet("privacy.photoVisibilityLabel"))}
                  options={[
                    { value: "card", label: tSet("privacy.photoCardOnly") },
                    { value: "hidden", label: tSet("privacy.photoHidden") },
                  ]}
                  value={privacy.photo_visibility}
                  onChange={(e) =>
                    patchPrivacy({
                      photo_visibility: e.target.value as PhotoVisibility,
                    })
                  }
                />
              </div>

              <div className="border-t border-line pt-4">
                <Switch
                  checked={privacy.hide_recents}
                  onCheckedChange={(val) => patchPrivacy({ hide_recents: val })}
                  label={stretch(tSet("privacy.hideRecentsLabel"))}
                  description={stretch(tSet("privacy.hideRecentsHint"))}
                  onLabel={tCommon("on")}
                  offLabel={tCommon("off")}
                />
              </div>
            </Card>

            <Card className="flex flex-col gap-2">
              <h2 className="text-base font-semibold text-ink break-words">
                {stretch(tSet("notifications.heading"))}
              </h2>
              <p className="text-sm text-ink-secondary break-words">
                {stretch(tSet("notifications.body", { appName: SITE.name }))}
              </p>
            </Card>
          </div>
        ) : null}

        {/* AUDIO (Spec 8.7) */}
        {section === "audio" ? (
          <Card className="flex flex-col gap-5">
            <div>
              <h2 className="text-base font-semibold text-ink break-words">
                {stretch(tSet("audio.heading"))}
              </h2>
              <p className="mt-1 text-xs text-ink-secondary break-words">
                {stretch(tSet("audio.subtitle"))}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label={stretch(tSet("audio.inputLabel"))}
                options={inputDeviceOptions}
                value={audio.inputDeviceId}
                onChange={(e) =>
                  setAudio((prev) => ({ ...prev, inputDeviceId: e.target.value }))
                }
              />
              <Select
                label={stretch(tSet("audio.outputLabel"))}
                hint={stretch(tSet("audio.outputHint"))}
                options={outputDeviceOptions}
                value={audio.outputDeviceId}
                onChange={(e) =>
                  setAudio((prev) => ({ ...prev, outputDeviceId: e.target.value }))
                }
              />
            </div>

            <div className="border-t border-line pt-4">
              <Switch
                checked={audio.noiseSuppression}
                onCheckedChange={(val) =>
                  setAudio((prev) => ({ ...prev, noiseSuppression: val }))
                }
                label={stretch(tSet("audio.noiseSuppressionLabel"))}
                description={stretch(tSet("audio.noiseSuppressionHint"))}
                onLabel={tCommon("on")}
                offLabel={tCommon("off")}
              />
            </div>
          </Card>
        ) : null}

        {/* LANGUAGE & APPEARANCE (Spec 8.7, 9.6) */}
        {section === "language" ? (
          <div className="flex flex-col gap-4">
            <Card className="flex flex-col gap-4">
              <div>
                <h2 className="text-base font-semibold text-ink break-words">
                  {stretch(tSet("language.heading"))}
                </h2>
                <p className="mt-1 text-xs text-ink-secondary break-words">
                  {stretch(tSet("language.subtitle"))}
                </p>
              </div>

              <div
                role="group"
                aria-label={tSet("language.groupAriaLabel")}
                className="flex flex-wrap gap-2"
              >
                {SETTINGS_SUPPORTED_LOCALES.map((code) => (
                  <Chip
                    key={code}
                    selected={selectedLocale === code}
                    onClick={() => handleSelectLanguage(code)}
                  >
                    {tLang(code)}
                  </Chip>
                ))}
              </div>

              {localeSavedNotice ? (
                <p
                  role="status"
                  aria-live="polite"
                  className="text-xs font-medium text-good break-words"
                >
                  {stretch(
                    tSet("language.updatedNotice", {
                      language: tLang(selectedLocale),
                    }),
                  )}
                </p>
              ) : null}
            </Card>

            <Card className="flex flex-col gap-3">
              <div>
                <h2 className="text-base font-semibold text-ink break-words">
                  {stretch(tSet("appearance.heading"))}
                </h2>
                <p className="mt-1 text-xs text-ink-secondary break-words">
                  {stretch(tSet("appearance.subtitle"))}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(["auto", "light", "dark"] as const).map((mode) => (
                  <Chip
                    key={mode}
                    selected={preference === mode}
                    onClick={() => setPreference(mode)}
                  >
                    {stretch(tSet(`appearance.${mode}`))}
                  </Chip>
                ))}
              </div>
            </Card>
          </div>
        ) : null}

        {/* ACCOUNT (API #12, #46, #47, FR-AUTH-3, REC-6) */}
        {section === "account" ? (
          <div className="flex flex-col gap-4">
            {translatedApiError ? (
              <Banner
                tone="danger"
                title={stretch(tSet("account.errorTitle"))}
                description={stretch(translatedApiError)}
              />
            ) : null}

            {/* Change email address (API #47) */}
            <Card className="flex flex-col gap-4">
              <div>
                <h2 className="text-base font-semibold text-ink break-words">
                  {stretch(tSet("account.changeEmailHeading"))}
                </h2>
                {userEmail ? (
                  <p className="mt-1 text-xs text-ink-secondary break-words">
                    {tSet("account.currentEmail", { email: userEmail })}
                  </p>
                ) : null}
              </div>

              {emailStep === "idle" ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const check = validateEmailInput(newEmail);
                    if (!check.valid) {
                      setEmailLocalError(tSet("account.invalidEmailError"));
                      return;
                    }
                    setEmailLocalError(null);
                    setNewEmail(check.normalized);
                    setEmailStep("code");
                  }}
                  noValidate
                  className="flex flex-col gap-3"
                >
                  <TextField
                    type="email"
                    inputMode="email"
                    label={stretch(tSet("account.newEmailLabel"))}
                    placeholder={tSet("account.newEmailPlaceholder")}
                    value={newEmail}
                    onChange={(e) => {
                      setNewEmail(e.target.value);
                      if (emailLocalError) setEmailLocalError(null);
                    }}
                    error={
                      emailLocalError ? stretch(emailLocalError) : undefined
                    }
                  />
                  <div>
                    <Button type="submit" variant="secondary">
                      {stretch(tSet("account.sendEmailCodeButton"))}
                    </Button>
                  </div>
                </form>
              ) : emailStep === "code" ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!validateOtpCode(emailCode)) {
                      setEmailLocalError(tSet("account.invalidCodeError"));
                      return;
                    }
                    setEmailLocalError(null);
                    setEmailStep("done");
                  }}
                  noValidate
                  className="flex flex-col gap-4"
                >
                  <p className="text-xs text-ink-secondary break-words">
                    {stretch(
                      tSet("account.verifyEmailSubtitle", {
                        email: newEmail || tSet("account.newEmailPlaceholder"),
                      }),
                    )}
                  </p>
                  <CodeInput
                    label={stretch(tSet("account.emailCodeLabel"))}
                    value={emailCode}
                    onChange={setEmailCode}
                    error={
                      emailLocalError ? stretch(emailLocalError) : undefined
                    }
                    digitLabelTemplate={(index, total) =>
                      tSet("account.codeDigitAria", { index, total })
                    }
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button type="submit" variant="primary">
                      {stretch(tSet("account.confirmEmailButton"))}
                    </Button>
                    <Button
                      type="button"
                      variant="quiet"
                      onClick={() => {
                        setEmailStep("idle");
                        setEmailCode("");
                        setEmailLocalError(null);
                      }}
                    >
                      {tCommon("cancel")}
                    </Button>
                  </div>
                </form>
              ) : (
                <p
                  role="status"
                  className="text-sm font-medium text-good break-words"
                >
                  {stretch(tSet("account.emailUpdatedStatus"))}
                </p>
              )}
            </Card>

            {/* Sign out & Sign out everywhere (API #12) */}
            <Card className="flex flex-col gap-3">
              <h2 className="text-base font-semibold text-ink break-words">
                {stretch(tSet("account.sessionsHeading"))}
              </h2>
              <p className="text-xs text-ink-secondary break-words">
                {stretch(tSet("account.sessionsSubtitle"))}
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <Button variant="secondary" onClick={onSignOut}>
                  {stretch(tSet("account.signOutButton"))}
                </Button>
                <Button
                  variant="quiet"
                  onClick={() => setSignOutAllOpen(true)}
                >
                  {stretch(tSet("account.signOutAllButton"))}
                </Button>
              </div>
            </Card>

            {/* Delete account (API #46, REC-6) */}
            <Card className="flex flex-col gap-3 border-danger/35">
              <h2 className="text-base font-semibold text-danger break-words">
                {stretch(tSet("account.deleteHeading"))}
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary break-words">
                {stretch(tSet("account.deleteRetentionNotice"))}
              </p>
              <div>
                <Button
                  variant="danger"
                  onClick={() => setDeleteDialogOpen(true)}
                >
                  {stretch(tSet("account.deleteOpenButton"))}
                </Button>
              </div>
            </Card>
          </div>
        ) : null}

        {/* Sign out everywhere confirmation dialog */}
        <Dialog
          open={signOutAllOpen}
          inline={embedded}
          onClose={() => setSignOutAllOpen(false)}
          title={stretch(tSet("account.signOutAllTitle"))}
          description={stretch(tSet("account.signOutAllDescription"))}
          closeLabel={tCommon("close")}
          footer={
            <>
              <Button variant="quiet" onClick={() => setSignOutAllOpen(false)}>
                {tCommon("cancel")}
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setSignOutAllOpen(false);
                  onSignOutAll?.();
                }}
              >
                {stretch(tSet("account.signOutAllConfirm"))}
              </Button>
            </>
          }
        >
          <p className="text-sm text-ink-secondary break-words">
            {stretch(tSet("account.signOutAllBody"))}
          </p>
        </Dialog>

        {/* Delete account with 6-digit email code dialog (API #46) */}
        <Dialog
          open={deleteDialogOpen}
          inline={embedded}
          onClose={() => setDeleteDialogOpen(false)}
          title={stretch(tSet("account.deleteDialogTitle"))}
          description={stretch(tSet("account.deleteDialogDescription"))}
          closeLabel={tCommon("close")}
          footer={
            deleteCodeSent ? (
              <>
                <Button
                  variant="quiet"
                  onClick={() => setDeleteDialogOpen(false)}
                >
                  {tCommon("cancel")}
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    if (!validateOtpCode(deleteCode)) {
                      setDeleteLocalError(tSet("account.invalidCodeError"));
                      return;
                    }
                    setDeleteLocalError(null);
                    setDeleteDialogOpen(false);
                    onConfirmDeleteAccount?.(deleteCode);
                  }}
                >
                  {stretch(tSet("account.deleteConfirmButton"))}
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="quiet"
                  onClick={() => setDeleteDialogOpen(false)}
                >
                  {tCommon("cancel")}
                </Button>
                <Button
                  variant="danger"
                  onClick={() => setDeleteCodeSent(true)}
                >
                  {stretch(tSet("account.sendDeleteCodeButton"))}
                </Button>
              </>
            )
          }
        >
          <div className="flex flex-col gap-4">
            <p className="text-sm text-ink-secondary break-words">
              {stretch(tSet("account.deleteRetentionNotice"))}
            </p>
            {deleteCodeSent ? (
              <CodeInput
                label={stretch(tSet("account.deleteCodeLabel"))}
                value={deleteCode}
                onChange={(next) => {
                  setDeleteCode(next);
                  if (deleteLocalError) setDeleteLocalError(null);
                }}
                error={deleteLocalError ? stretch(deleteLocalError) : undefined}
                digitLabelTemplate={(index, total) =>
                  tSet("account.codeDigitAria", { index, total })
                }
              />
            ) : null}
          </div>
        </Dialog>
      </div>
    </AppShell>
  );
}
