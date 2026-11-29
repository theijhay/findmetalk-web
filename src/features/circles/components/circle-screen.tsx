"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import * as React from "react";

import { AppShell } from "@/components/layout/app-shell";
import { Button, EmptyState } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useWakeLock } from "@/features/calls/use-wake-lock";
import { CircleInvitePanel } from "@/features/circles/components/circle-invite-panel";
import { CreateCircleView } from "@/features/circles/components/create-circle-view";
import { InCircleView } from "@/features/circles/components/in-circle-view";
import { JoinCirclePreview } from "@/features/circles/components/join-circle-preview";
import { OpenCircleCluster } from "@/features/circles/components/open-circle-cluster";
import type {
  CircleData,
  CircleInviteData,
  CircleInvitePreview,
  CircleJoinRequest,
  CircleSafetyAlert,
  CircleScreenPhase,
  OpenCircleCloudSummary,
} from "@/lib/circles";

export interface CircleScreenProps {
  readonly phase?: CircleScreenPhase;
  readonly viewerUserId?: string;
  readonly openCircles?: readonly OpenCircleCloudSummary[];
  readonly circle?: CircleData | null;
  readonly invitePreview?: CircleInvitePreview | null;
  readonly invites?: readonly CircleInviteData[];
  readonly joinRequests?: readonly CircleJoinRequest[];
  readonly safetyAlert?: CircleSafetyAlert | null;
  readonly initialBlockedMemberIds?: readonly string[];
  readonly longCopy?: boolean;
  readonly embedded?: boolean;
  readonly onPhaseChange?: (phase: CircleScreenPhase) => void;
  readonly onBackToCloud?: () => void;
}

/**
 * Presentational orchestrator for all Circle states (Spec 7.8, Spec 9.8,
 * FR-GRP-1 to FR-GRP-10, REC-2).
 *
 * Uses AppShell with `surface="circle"` so "I need help" stays reachable at all
 * times and primary navigation is hidden while in a circle.
 */
export function CircleScreen({
  phase = "create",
  viewerUserId = "",
  openCircles = [],
  circle = null,
  invitePreview = null,
  invites = [],
  joinRequests = [],
  safetyAlert = null,
  initialBlockedMemberIds = [],
  longCopy = false,
  embedded = false,
  onPhaseChange,
  onBackToCloud,
}: CircleScreenProps) {
  const tCircles = useTranslations("circles");
  const [muted, setMuted] = React.useState(false);

  const stretch = React.useCallback(
    (text: string) => {
      if (!longCopy) return text;
      const pad = text.slice(0, Math.max(6, Math.ceil(text.length * 0.4)));
      return `${text} (${pad})`;
    },
    [longCopy],
  );

  useWakeLock(phase === "in_circle" && !embedded);

  return (
    <AppShell inlinePreview={embedded} surface="circle">
      {phase === "sky_clusters" ? (
        openCircles.length > 0 ? (
          <section
            aria-label={tCircles("clustersRegionLabel")}
            className="mx-auto flex w-full max-w-3xl flex-col gap-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-ink break-words">
                  {stretch(tCircles("clustersHeading"))}
                </h1>
                <p className="text-sm text-ink-secondary break-words">
                  {stretch(tCircles("clustersSubtitle"))}
                </p>
              </div>
              <Button
                variant="primary"
                onClick={() => onPhaseChange?.("create")}
              >
                {stretch(tCircles("startCircleButton"))}
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {openCircles.map((item) => (
                <OpenCircleCluster
                  key={item.id}
                  circle={item}
                  onSelect={() => onPhaseChange?.("join_preview")}
                  stretch={stretch}
                />
              ))}
            </div>
          </section>
        ) : (
          <EmptyState
            title={stretch(tCircles("emptyClustersTitle"))}
            body={stretch(tCircles("emptyClustersBody"))}
            action={
              <Button
                variant="primary"
                onClick={() => onPhaseChange?.("create")}
              >
                {stretch(tCircles("startCircleButton"))}
              </Button>
            }
          />
        )
      ) : phase === "create" ? (
        <CreateCircleView
          onCreate={() => onPhaseChange?.("in_circle")}
          onCancel={onBackToCloud}
          stretch={stretch}
        />
      ) : phase === "invite" ? (
        <CircleInvitePanel
          circleTitle={circle?.title || tCircles("untitledPrivate")}
          invites={invites}
          onDone={() => onPhaseChange?.("in_circle")}
          stretch={stretch}
        />
      ) : phase === "join_preview" ||
        phase === "awaiting_approval" ||
        phase === "unavailable" ? (
        <JoinCirclePreview
          mode={phase}
          preview={invitePreview}
          onConfirmJoin={() =>
            onPhaseChange?.(
              invitePreview?.type === "open"
                ? "awaiting_approval"
                : "in_circle",
            )
          }
          onWithdrawRequest={() => onPhaseChange?.("sky_clusters")}
          onBackToCloud={onBackToCloud}
          stretch={stretch}
        />
      ) : phase === "in_circle" && circle ? (
        <InCircleView
          circle={circle}
          viewerUserId={viewerUserId}
          muted={muted}
          onToggleMute={() => setMuted((prev) => !prev)}
          onLeave={() => onPhaseChange?.("ended")}
          joinRequests={joinRequests}
          safetyAlert={safetyAlert}
          initialBlockedMemberIds={initialBlockedMemberIds}
          onHostOpenInvites={() => onPhaseChange?.("invite")}
          onHostCloseCircle={() => onPhaseChange?.("ended")}
          inlineModals={embedded}
          stretch={stretch}
        />
      ) : (
        <EmptyState
          title={stretch(tCircles("ended.title"))}
          body={stretch(tCircles("ended.body"))}
          action={
            onBackToCloud ? (
              <Button variant="primary" onClick={onBackToCloud}>
                {stretch(tCircles("backToCloud"))}
              </Button>
            ) : (
              <Link
                href={ROUTES.cloud}
                className="inline-flex min-h-target items-center justify-center rounded-[var(--radius-control)] bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent hover:bg-accent-hover"
              >
                {stretch(tCircles("backToCloud"))}
              </Link>
            )
          }
        />
      )}
    </AppShell>
  );
}
