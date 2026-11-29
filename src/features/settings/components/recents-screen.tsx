"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import * as React from "react";

import { AppShell } from "@/components/layout/app-shell";
import { Avatar, Banner, Button, Card, EmptyState, Skeleton } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import {
  canCallRecent,
  formatRecentDate,
  MAX_RECENTS_COUNT,
  normalizeRecentsList,
  type RecentPersonItem,
  removeRecentById,
} from "@/lib/settings";
import { cn } from "@/lib/utils";

export type RecentsDataState = "ready" | "loading" | "empty" | "hidden" | "error";

export interface RecentsScreenProps {
  readonly items?: readonly RecentPersonItem[];
  readonly viewerIsOpen?: boolean;
  readonly dataState?: RecentsDataState;
  readonly onCallRecent?: (userId: string) => void;
  readonly onRemoveRecent?: (userId: string) => void;
  readonly onOpenSettings?: () => void;
  readonly onBackToCloud?: () => void;
  readonly longCopy?: boolean;
  readonly embedded?: boolean;
}

/**
 * Private Recents list: people you spoke with and chose to keep ("Talk again"),
 * newest first, capped at 50, callable only while they are open (Spec 8.5,
 * FR-RECENT-1, FR-RECENT-2, FR-RECENT-3, API #30).
 */
export function RecentsScreen({
  items = [],
  viewerIsOpen = true,
  dataState = "ready",
  onCallRecent,
  onRemoveRecent,
  onOpenSettings,
  onBackToCloud,
  longCopy = false,
  embedded = false,
}: RecentsScreenProps) {
  const tRecents = useTranslations("recents");
  const tCommon = useTranslations("common");
  const [localItems, setLocalItems] = React.useState<RecentPersonItem[]>(() =>
    normalizeRecentsList(items),
  );

  const stretch = React.useCallback(
    (text: string) => {
      if (!longCopy) return text;
      const pad = text.slice(0, Math.max(6, Math.ceil(text.length * 0.4)));
      return `${text} (${pad})`;
    },
    [longCopy],
  );

  const handleRemove = (userId: string) => {
    setLocalItems((prev) => removeRecentById(prev, userId));
    onRemoveRecent?.(userId);
  };

  return (
    <AppShell inlinePreview={embedded} surface="recents" activeTab="recents">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        <header className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-bold text-ink break-words">
            {stretch(tRecents("title"))}
          </h1>
          <p className="text-sm text-ink-secondary break-words">
            {stretch(tRecents("subtitle", { max: MAX_RECENTS_COUNT }))}
          </p>
        </header>

        {!viewerIsOpen && dataState === "ready" && localItems.length > 0 ? (
          <Banner
            tone="info"
            title={stretch(tRecents("viewerClosedTitle"))}
            description={stretch(tRecents("viewerClosedBody"))}
          />
        ) : null}

        {dataState === "error" ? (
          <Banner
            tone="danger"
            title={stretch(tRecents("errorTitle"))}
            description={stretch(tRecents("errorBody"))}
            action={<Button variant="secondary">{tCommon("retry")}</Button>}
          />
        ) : null}

        {dataState === "loading" ? (
          <Card className="flex flex-col gap-3 py-6">
            <Skeleton label={tRecents("loadingLabel")} className="h-16 w-full" />
            <Skeleton label={tRecents("loadingLabel")} className="h-16 w-full" />
            <Skeleton label={tRecents("loadingLabel")} className="h-16 w-4/5" />
          </Card>
        ) : dataState === "hidden" ? (
          <EmptyState
            title={stretch(tRecents("hiddenTitle"))}
            body={stretch(tRecents("hiddenBody"))}
            action={
              onOpenSettings ? (
                <Button variant="secondary" onClick={onOpenSettings}>
                  {stretch(tRecents("openPrivacySettings"))}
                </Button>
              ) : (
                <Link
                  href={ROUTES.settings}
                  className="inline-flex min-h-target items-center justify-center rounded-[var(--radius-control)] border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface-sunken"
                >
                  {stretch(tRecents("openPrivacySettings"))}
                </Link>
              )
            }
          />
        ) : dataState === "empty" || localItems.length === 0 ? (
          <EmptyState
            title={stretch(tRecents("emptyTitle"))}
            body={stretch(tRecents("emptyBody"))}
            action={
              onBackToCloud ? (
                <Button variant="primary" onClick={onBackToCloud}>
                  {stretch(tRecents("backToCloud"))}
                </Button>
              ) : (
                <Link
                  href={ROUTES.cloud}
                  className="inline-flex min-h-target items-center justify-center rounded-[var(--radius-control)] bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent hover:bg-accent-hover"
                >
                  {stretch(tRecents("backToCloud"))}
                </Link>
              )
            }
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {localItems.map((person) => {
              const gate = canCallRecent(person, viewerIsOpen);
              const dateLabel = formatRecentDate(person.last_call_at);

              return (
                <li key={person.user_id}>
                  <Card className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-3.5">
                      <Avatar
                        presetId={person.avatar_id}
                        allowPhoto={false}
                        size="md"
                        statusPreset={
                          person.is_open ? "happy_to_listen" : "custom"
                        }
                        label={person.display_name}
                      />
                      <div className="min-w-0 flex-1 flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-semibold text-ink break-words">
                            {person.display_name}
                          </h2>
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border px-2.5 py-0.5 text-xs font-semibold",
                              person.is_open
                                ? "border-good/40 bg-good/10 text-good"
                                : "border-line bg-surface-sunken text-ink-secondary",
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                "h-2 w-2 rounded-full",
                                person.is_open ? "bg-good" : "bg-ink-muted",
                              )}
                            />
                            <span>
                              {stretch(
                                person.is_open
                                  ? tRecents("statusOpen")
                                  : tRecents("statusNotOpen"),
                              )}
                            </span>
                          </span>
                        </div>
                        {dateLabel ? (
                          <p className="text-xs text-ink-muted break-words">
                            {tRecents("lastTalked", { date: dateLabel })}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant="primary"
                        disabled={!gate.allowed}
                        onClick={() => onCallRecent?.(person.user_id)}
                      >
                        {stretch(
                          tRecents("callButton", { name: person.display_name }),
                        )}
                      </Button>
                      <Button
                        variant="quiet"
                        onClick={() => handleRemove(person.user_id)}
                        aria-label={tRecents("removeAria", {
                          name: person.display_name,
                        })}
                      >
                        {stretch(tRecents("removeButton"))}
                      </Button>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </AppShell>
  );
}
