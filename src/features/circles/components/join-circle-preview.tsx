"use client";

import { useTranslations } from "next-intl";
import * as React from "react";

import { Avatar, Banner, Button, Card } from "@/components/ui";
import type { CircleInvitePreview } from "@/lib/circles";

export interface JoinCirclePreviewProps {
  readonly mode: "join_preview" | "awaiting_approval" | "unavailable";
  readonly preview?: CircleInvitePreview | null;
  readonly onConfirmJoin?: (circleId: string) => void;
  readonly onWithdrawRequest?: () => void;
  readonly onBackToCloud?: () => void;
  readonly stretch?: (text: string) => string;
}

/**
 * Circle join preview (who is inside, type, mandatory recording notice before
 * joining), pending host-approval screen, and neutral "Can't join this circle"
 * state (Spec 7.8 steps 4 and 8, FR-GRP-3, REC-2, API #36 to #38).
 */
export function JoinCirclePreview({
  mode,
  preview = null,
  onConfirmJoin,
  onWithdrawRequest,
  onBackToCloud,
  stretch = (v) => v,
}: JoinCirclePreviewProps) {
  const tCircles = useTranslations("circles");
  const tLang = useTranslations("languages");

  if (mode === "unavailable") {
    return (
      <Card elevated className="mx-auto flex w-full max-w-md flex-col items-center gap-4 py-7 text-center">
        <h1
          role="status"
          aria-live="polite"
          className="text-xl font-bold text-ink break-words"
        >
          {stretch(tCircles("unavailable.title"))}
        </h1>
        <p className="text-sm text-ink-secondary break-words">
          {stretch(tCircles("unavailable.body"))}
        </p>
        <Button variant="primary" fullWidth onClick={onBackToCloud}>
          {stretch(tCircles("backToCloud"))}
        </Button>
      </Card>
    );
  }

  if (mode === "awaiting_approval") {
    return (
      <Card elevated className="mx-auto flex w-full max-w-md flex-col items-center gap-4 py-7 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-accent/40 bg-sky-glow/10">
          <span
            aria-hidden="true"
            className="own-orb-glow h-6 w-6 rounded-full bg-accent/60"
          />
        </div>
        <h1
          role="status"
          aria-live="polite"
          className="text-xl font-bold text-ink break-words"
        >
          {stretch(tCircles("awaitingApproval.title"))}
        </h1>
        <p className="text-sm text-ink-secondary break-words">
          {stretch(tCircles("awaitingApproval.body"))}
        </p>
        <Button variant="secondary" fullWidth onClick={onWithdrawRequest}>
          {stretch(tCircles("awaitingApproval.withdrawButton"))}
        </Button>
      </Card>
    );
  }

  if (!preview) return null;

  const title =
    preview.title ||
    (preview.type === "open"
      ? tCircles("untitledOpen")
      : tCircles("untitledPrivate"));
  const languageLabel = tLang.has(preview.language)
    ? tLang(preview.language)
    : preview.language;

  return (
    <Card elevated className="mx-auto flex w-full max-w-lg flex-col gap-5">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-[var(--radius-pill)] border border-line bg-surface-sunken px-2.5 py-0.5 text-xs font-semibold text-ink-secondary">
            {stretch(tCircles(`types.${preview.type}`))}
          </span>
          <span className="rounded-[var(--radius-pill)] border border-line bg-surface-sunken px-2.5 py-0.5 text-xs font-medium text-ink-secondary">
            {languageLabel}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-ink break-words">
          {stretch(title)}
        </h1>
        <p className="text-sm text-ink-secondary break-words">
          {tCircles("joinPreview.memberCount", { count: preview.member_count })}
        </p>
      </div>

      {/* Who is currently in the circle */}
      <div className="flex flex-col gap-2.5">
        <h2 className="text-xs font-semibold tracking-wide text-ink-secondary uppercase">
          {stretch(tCircles("joinPreview.whoIsHere"))}
        </h2>
        <ul className="flex flex-wrap gap-2.5">
          {preview.members.map((member, index) => (
            <li
              key={`${member.display_name}-${index}`}
              className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-line bg-surface-raised px-3 py-1.5"
            >
              <Avatar
                presetId={member.avatar_id}
                allowPhoto={false}
                size="sm"
                label={member.display_name}
              />
              <span className="text-sm font-medium text-ink break-words">
                {member.display_name}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Mandatory recording notice before joining (Spec 7.8 step 4, REC-2) */}
      {preview.recorded ? (
        <Banner
          tone="info"
          title={stretch(tCircles("joinPreview.recordingHeading"))}
          description={stretch(tCircles("joinPreview.recordingNotice"))}
        />
      ) : null}

      <div className="flex flex-col gap-2.5 border-t border-line pt-4">
        <Button
          variant="primary"
          fullWidth
          onClick={() => onConfirmJoin?.(preview.circle_id)}
        >
          {stretch(
            preview.type === "open"
              ? tCircles("askToJoinButton")
              : tCircles("joinPreview.joinButton"),
          )}
        </Button>
        <Button variant="quiet" fullWidth onClick={onBackToCloud}>
          {stretch(tCircles("backToCloud"))}
        </Button>
      </div>
    </Card>
  );
}
