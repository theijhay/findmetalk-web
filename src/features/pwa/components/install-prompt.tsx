"use client";

import { useTranslations } from "next-intl";
import * as React from "react";

import { Button, Card } from "@/components/ui";
import { SITE } from "@/config/site";
import {
  type InstallPromptEligibilityInput,
  shouldOfferInstallPrompt,
} from "@/lib/pwa";

export interface InstallPromptProps {
  readonly eligibility: InstallPromptEligibilityInput;
  readonly onInstall?: () => void;
  readonly onDismiss?: () => void;
  readonly showInstalledConfirmation?: boolean;
  readonly stretch?: (text: string) => string;
}

/**
 * Install-the-app prompt offered ONCE, after the first successful call, and
 * NEVER before (Spec 7.1 step 8, Spec 9.6).
 *
 * - Android Chrome / Chromium: single primary Install button + quiet Not now.
 * - iOS Safari: clear 3-step Add to Home Screen instructions + Got it.
 */
export function InstallPrompt({
  eligibility,
  onInstall,
  onDismiss,
  showInstalledConfirmation = false,
  stretch = (v) => v,
}: InstallPromptProps) {
  const tPwa = useTranslations("pwa");
  const [installedLocally, setInstalledLocally] = React.useState(
    showInstalledConfirmation || eligibility.isStandalone,
  );
  const [dismissed, setDismissed] = React.useState(false);

  if (installedLocally) {
    return (
      <Card className="mx-auto flex w-full max-w-lg items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/icons/icon-192x192.png"
          alt={tPwa("iconAlt", { appName: SITE.name })}
          width={56}
          height={56}
          className="h-14 w-14 shrink-0 rounded-[var(--radius-control)] border border-line"
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-ink break-words">
            {stretch(tPwa("installedTitle", { appName: SITE.name }))}
          </h2>
          <p className="mt-0.5 text-sm text-ink-secondary break-words">
            {stretch(tPwa("installedBody"))}
          </p>
        </div>
      </Card>
    );
  }

  if (dismissed || !shouldOfferInstallPrompt(eligibility)) {
    return null;
  }

  const isIos = eligibility.platform === "ios_safari";

  const handleInstall = () => {
    setInstalledLocally(true);
    onInstall?.();
  };

  const handleDismiss = () => {
    setDismissed(true);
    onDismiss?.();
  };

  return (
    <Card
      elevated
      role="region"
      aria-label={tPwa("regionLabel", { appName: SITE.name })}
      className="mx-auto flex w-full max-w-lg flex-col gap-5"
    >
      <div className="flex items-start gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/icons/icon-192x192.png"
          alt={tPwa("iconAlt", { appName: SITE.name })}
          width={60}
          height={60}
          className="h-15 w-15 shrink-0 rounded-[var(--radius-card)] border border-line shadow-[var(--shadow-card)]"
        />
        <div className="min-w-0 flex-1 flex flex-col gap-1">
          <h2 className="text-lg font-bold text-ink break-words">
            {stretch(tPwa("title", { appName: SITE.name }))}
          </h2>
          <p className="text-sm text-ink-secondary break-words">
            {stretch(tPwa("subtitle", { appName: SITE.name }))}
          </p>
        </div>
      </div>

      {isIos ? (
        <div className="flex flex-col gap-3 rounded-[var(--radius-control)] border border-line bg-surface-sunken p-4">
          <p className="text-xs font-semibold text-ink break-words">
            {stretch(tPwa("ios.heading"))}
          </p>
          <ol className="list-decimal space-y-2 pl-5 text-sm text-ink-secondary">
            <li>
              <span className="inline-flex flex-wrap items-center gap-1.5">
                <span>{stretch(tPwa("ios.step1"))}</span>
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  className="inline h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M10 3v9M6.5 6.5L10 3l3.5 3.5M4.5 11v4.5A1.5 1.5 0 006 17h8a1.5 1.5 0 001.5-1.5V11"
                  />
                </svg>
              </span>
            </li>
            <li>{stretch(tPwa("ios.step2"))}</li>
            <li>{stretch(tPwa("ios.step3"))}</li>
          </ol>
        </div>
      ) : null}

      <div className="flex flex-col gap-2.5 border-t border-line pt-4 sm:flex-row-reverse">
        {isIos ? (
          <Button variant="primary" fullWidth onClick={handleDismiss}>
            {stretch(tPwa("ios.gotItButton"))}
          </Button>
        ) : (
          <>
            <Button variant="primary" fullWidth onClick={handleInstall}>
              {stretch(tPwa("installButton", { appName: SITE.name }))}
            </Button>
            <Button variant="quiet" fullWidth onClick={handleDismiss}>
              {stretch(tPwa("dismissButton"))}
            </Button>
          </>
        )}
      </div>

      <p className="text-center text-xs text-ink-muted break-words">
        {stretch(tPwa("onceNote"))}
      </p>
    </Card>
  );
}
