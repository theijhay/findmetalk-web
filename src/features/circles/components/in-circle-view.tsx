"use client";

import { useTranslations } from "next-intl";
import * as React from "react";

import { Avatar, Banner, Button, Card, Chip, Dialog, Sheet, TextField } from "@/components/ui";
import { RecordingIndicator } from "@/features/calls/components/recording-indicator";
import {
  type CircleData,
  type CircleJoinRequest,
  type CircleSafetyAlert,
  computeCircleOrbPositions,
  isCircleHost,
} from "@/lib/circles";
import { REPORT_NOTE_MAX_LENGTH, REPORT_REASONS, type SafetyReportReason } from "@/lib/safety";
import { cn } from "@/lib/utils";

export interface InCircleViewProps {
  readonly circle: CircleData;
  readonly viewerUserId: string;
  readonly muted: boolean;
  readonly onToggleMute: () => void;
  readonly onLeave: () => void;
  readonly joinRequests?: readonly CircleJoinRequest[];
  readonly safetyAlert?: CircleSafetyAlert | null;
  readonly initialBlockedMemberIds?: readonly string[];
  readonly onApproveRequest?: (requestId: string) => void;
  readonly onDeclineRequest?: (requestId: string) => void;
  readonly onHostMuteMember?: (userId: string) => void;
  readonly onHostRemoveMember?: (userId: string) => void;
  readonly onHostToggleLock?: () => void;
  readonly onHostOpenInvites?: () => void;
  readonly onHostCloseCircle?: () => void;
  readonly onBlockMember?: (userId: string) => void;
  readonly onReportMember?: (payload: {
    readonly reported_user_id: string;
    readonly reason: SafetyReportReason;
    readonly note: string;
  }) => void;
  readonly inlineModals?: boolean;
  readonly stretch?: (text: string) => string;
}

/**
 * Active Circle voice room (Spec 7.8, Spec 9.8, FR-GRP-5, FR-GRP-6, REC-2,
 * API #36, #38, #39, #40).
 *
 * - Members appear as orbs arranged around a calm centre; a speaking member's
 *   orb gently brightens. Zero counts or rankings of who talked most.
 * - Host badge is a subtle ring (never a crown).
 * - Mute, Leave, Report and Block remain always visible on screen, paired with
 *   the persistent "Recorded for safety" indicator whenever recorded is true.
 * - Blocking someone inside a circle mutes them for you immediately and offers
 *   "Leave circle".
 */
export function InCircleView({
  circle,
  viewerUserId,
  muted,
  onToggleMute,
  onLeave,
  joinRequests = [],
  safetyAlert = null,
  initialBlockedMemberIds = [],
  onApproveRequest,
  onDeclineRequest,
  onHostMuteMember,
  onHostRemoveMember,
  onHostToggleLock,
  onHostOpenInvites,
  onHostCloseCircle,
  onBlockMember,
  onReportMember,
  inlineModals = false,
  stretch = (v) => v,
}: InCircleViewProps) {
  const tCircles = useTranslations("circles");
  const tSafety = useTranslations("safety");
  const tCommon = useTranslations("common");
  const tLang = useTranslations("languages");

  const host = isCircleHost(circle, viewerUserId);
  const [locked, setLocked] = React.useState(circle.state === "locked");
  const [blockedMemberIds, setBlockedMemberIds] = React.useState<
    readonly string[]
  >(initialBlockedMemberIds);
  const [selectedTargetId, setSelectedTargetId] = React.useState<string | null>(
    () =>
      circle.members.find((m) => m.user_id !== viewerUserId)?.user_id ?? null,
  );
  const [blockDialogOpen, setBlockDialogOpen] = React.useState(false);
  const [reportSheetOpen, setReportSheetOpen] = React.useState(false);
  const [closeConfirmOpen, setCloseConfirmOpen] = React.useState(false);
  const [reportReason, setReportReason] =
    React.useState<SafetyReportReason>("harassment");
  const [reportNote, setReportNote] = React.useState("");

  const otherMembers = React.useMemo(
    () => circle.members.filter((m) => m.user_id !== viewerUserId),
    [circle.members, viewerUserId],
  );

  const selectedTarget =
    otherMembers.find((m) => m.user_id === selectedTargetId) ??
    otherMembers[0] ??
    null;

  const orbPositions = React.useMemo(
    () => computeCircleOrbPositions(circle.members.length),
    [circle.members.length],
  );

  const alertMemberName = React.useMemo(() => {
    if (!safetyAlert) return null;
    const found = circle.members.find(
      (m) => m.user_id === safetyAlert.member_id,
    );
    return found?.display_name ?? tCircles("host.memberFallback");
  }, [safetyAlert, circle.members, tCircles]);

  const title =
    circle.title ||
    (circle.type === "open"
      ? tCircles("untitledOpen")
      : tCircles("untitledPrivate"));
  const languageLabel = tLang.has(circle.language)
    ? tLang(circle.language)
    : circle.language;

  return (
    <section
      aria-label={tCircles("inCircle.regionLabel")}
      className="mx-auto flex w-full max-w-3xl flex-col gap-5"
    >
      {/* Top status bar: Circle title, type/lock badge & persistent recording indicator */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-ink break-words">
              {stretch(title)}
            </h1>
            <span className="rounded-[var(--radius-pill)] border border-line bg-surface-sunken px-2.5 py-0.5 text-xs font-medium text-ink-secondary">
              {stretch(tCircles(`types.${circle.type}`))} · {languageLabel}
            </span>
            {locked ? (
              <span className="rounded-[var(--radius-pill)] border border-caution/40 bg-caution/10 px-2.5 py-0.5 text-xs font-semibold text-caution">
                {stretch(tCircles("inCircle.lockedBadge"))}
              </span>
            ) : null}
          </div>
          <p className="text-xs text-ink-secondary">
            {tCircles("inCircle.capacityLabel", {
              count: circle.members.length,
              max: circle.max_size,
            })}
          </p>
        </div>

        <RecordingIndicator recorded={circle.recorded} stretch={stretch} />
      </div>

      {/* Block-inside-circle reassurance banner offering Leave circle (Spec 7.8 step 7) */}
      {blockedMemberIds.length > 0 ? (
        <Banner
          tone="info"
          title={stretch(tCircles("inCircle.blockedInCircleTitle"))}
          description={stretch(tCircles("inCircle.blockedInCircleBody"))}
          action={
            <Button variant="danger" onClick={onLeave}>
              {stretch(tCircles("inCircle.leaveButton"))}
            </Button>
          }
        />
      ) : null}

      {/* Host safety alert banner when a block occurs in the circle (API #40: never names who blocked) */}
      {host && safetyAlert && alertMemberName ? (
        <Banner
          tone="caution"
          title={stretch(tCircles("host.safetyAlertTitle"))}
          description={stretch(
            tCircles("host.safetyAlertBody", { name: alertMemberName }),
          )}
        />
      ) : null}

      {/* Calm circular orb ring around a serene centre (Spec 9.8) */}
      <Card elevated className="flex flex-col gap-5">
        <div
          aria-label={tCircles("inCircle.ringAriaLabel")}
          className="relative mx-auto h-72 w-full max-w-lg rounded-[var(--radius-card)] bg-gradient-to-b from-sky-top/70 to-sky-bottom/70 sm:h-80"
        >
          {/* Soft centre ring */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border border-line/70 sm:h-52 sm:w-52"
          />

          {circle.members.map((member, index) => {
            const pos = orbPositions[index] ?? { xPercent: 50, yPercent: 50 };
            const isHostMember = member.role === "host";
            const isMutedForViewer =
              member.muted || blockedMemberIds.includes(member.user_id);
            const isSpeaking = Boolean(member.speaking && !isMutedForViewer);

            return (
              <div
                key={member.user_id}
                style={{
                  left: `${pos.xPercent}%`,
                  top: `${pos.yPercent}%`,
                }}
                className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 text-center"
              >
                <div
                  className={cn(
                    "relative rounded-full p-1 transition-all duration-[var(--duration-fast)]",
                    /* Speaking member gently brightens; subtle host ring (never a crown) */
                    isSpeaking && "bg-good/20 ring-4 ring-good/45",
                    !isSpeaking &&
                      isHostMember &&
                      "ring-2 ring-accent/65 ring-offset-2 ring-offset-surface",
                  )}
                >
                  <Avatar
                    presetId={member.avatar_id}
                    allowPhoto={false}
                    size="md"
                    statusPreset={isSpeaking ? "happy_to_listen" : "just_chat"}
                    label={tCircles("inCircle.memberOrbAria", {
                      name: member.display_name,
                      state: isMutedForViewer
                        ? tCircles("inCircle.mutedTag")
                        : isSpeaking
                          ? tCircles("inCircle.speakingTag")
                          : tCircles("inCircle.listeningTag"),
                    })}
                  />
                </div>
                <span className="max-w-[7rem] rounded-[var(--radius-pill)] border border-line bg-surface/95 px-2 py-0.5 text-xs font-semibold text-ink shadow-[var(--shadow-card)]">
                  <span className="block truncate">{member.display_name}</span>
                  {isHostMember ? (
                    <span className="block text-[10px] font-medium text-accent">
                      {stretch(tCircles("inCircle.hostTag"))}
                    </span>
                  ) : isMutedForViewer ? (
                    <span className="block text-[10px] font-medium text-ink-muted">
                      {stretch(tCircles("inCircle.mutedTag"))}
                    </span>
                  ) : isSpeaking ? (
                    <span className="block text-[10px] font-medium text-good">
                      {stretch(tCircles("inCircle.speakingTag"))}
                    </span>
                  ) : null}
                </span>
              </div>
            );
          })}
        </div>

        {/* Always-visible member call & safety controls (Spec 7.8, FR-GRP-6) */}
        <div
          role="group"
          aria-label={tCircles("inCircle.controlsLabel")}
          className="grid grid-cols-2 gap-3 border-t border-line pt-4 sm:grid-cols-4"
        >
          <Button
            variant={muted ? "primary" : "secondary"}
            aria-pressed={muted}
            onClick={onToggleMute}
          >
            {stretch(
              muted
                ? tCircles("inCircle.unmuteButton")
                : tCircles("inCircle.muteButton"),
            )}
          </Button>
          <Button variant="danger" onClick={onLeave}>
            {stretch(tCircles("inCircle.leaveButton"))}
          </Button>
          <Button
            variant="secondary"
            disabled={!selectedTarget}
            onClick={() => setReportSheetOpen(true)}
          >
            {stretch(tCircles("inCircle.reportButton"))}
          </Button>
          <Button
            variant="secondary"
            disabled={!selectedTarget}
            onClick={() => setBlockDialogOpen(true)}
          >
            {stretch(tCircles("inCircle.blockButton"))}
          </Button>
        </div>
      </Card>

      {/* Host controls: join requests, member mute/remove, lock, invite, close (FR-GRP-5, API #38, #39) */}
      {host ? (
        <Card className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-ink break-words">
                {stretch(tCircles("host.heading"))}
              </h2>
              <p className="text-xs text-ink-secondary break-words">
                {stretch(tCircles("host.subtitle"))}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                aria-pressed={locked}
                onClick={() => {
                  setLocked((prev) => !prev);
                  onHostToggleLock?.();
                }}
              >
                {stretch(
                  locked
                    ? tCircles("host.unlockButton")
                    : tCircles("host.lockButton"),
                )}
              </Button>
              {circle.type === "private" && onHostOpenInvites ? (
                <Button variant="secondary" onClick={onHostOpenInvites}>
                  {stretch(tCircles("host.invitesButton"))}
                </Button>
              ) : null}
              <Button
                variant="danger"
                onClick={() => setCloseConfirmOpen(true)}
              >
                {stretch(tCircles("host.closeCircleButton"))}
              </Button>
            </div>
          </div>

          {/* Pending join requests for open circles (FR-GRP-3) */}
          {joinRequests.length > 0 ? (
            <div className="flex flex-col gap-2.5 border-t border-line pt-4">
              <h3 className="text-sm font-semibold text-ink break-words">
                {stretch(tCircles("host.joinRequestsHeading"))}
              </h3>
              <ul className="flex flex-col gap-2.5">
                {joinRequests.map((req) => (
                  <li
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-control)] border border-line bg-surface-raised p-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <Avatar
                        presetId={req.user.avatar_id}
                        allowPhoto={false}
                        size="sm"
                        label={req.user.display_name}
                      />
                      <span className="text-sm font-medium text-ink break-words">
                        {req.user.display_name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="primary"
                        onClick={() => onApproveRequest?.(req.id)}
                      >
                        {stretch(tCircles("host.approveButton"))}
                      </Button>
                      <Button
                        variant="quiet"
                        onClick={() => onDeclineRequest?.(req.id)}
                      >
                        {stretch(tCircles("host.declineButton"))}
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {/* Per-member host mute & remove controls */}
          {otherMembers.length > 0 ? (
            <div className="flex flex-col gap-2.5 border-t border-line pt-4">
              <h3 className="text-sm font-semibold text-ink break-words">
                {stretch(tCircles("host.membersHeading"))}
              </h3>
              <ul className="flex flex-col gap-2">
                {otherMembers.map((member) => (
                  <li
                    key={member.user_id}
                    className="flex flex-wrap items-center justify-between gap-2.5 rounded-[var(--radius-control)] border border-line bg-surface-raised px-3 py-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <Avatar
                        presetId={member.avatar_id}
                        allowPhoto={false}
                        size="sm"
                        label={member.display_name}
                      />
                      <span className="text-sm font-medium text-ink break-words">
                        {member.display_name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => onHostMuteMember?.(member.user_id)}
                      >
                        {stretch(tCircles("host.muteMemberButton"))}
                      </Button>
                      <Button
                        variant="quiet"
                        onClick={() => onHostRemoveMember?.(member.user_id)}
                      >
                        {stretch(tCircles("host.removeMemberButton"))}
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </Card>
      ) : null}

      {/* Block member inside circle Dialog (Spec 7.8 step 7, API #40) */}
      <Dialog
        open={blockDialogOpen}
        inline={inlineModals}
        onClose={() => setBlockDialogOpen(false)}
        title={stretch(tCircles("blockMemberDialog.title"))}
        description={stretch(tCircles("blockMemberDialog.description"))}
        closeLabel={tCommon("close")}
        footer={
          <>
            <Button variant="quiet" onClick={() => setBlockDialogOpen(false)}>
              {tCommon("cancel")}
            </Button>
            <Button
              variant="danger"
              disabled={!selectedTarget}
              onClick={() => {
                if (!selectedTarget) return;
                setBlockedMemberIds((prev) =>
                  prev.includes(selectedTarget.user_id)
                    ? prev
                    : [...prev, selectedTarget.user_id],
                );
                onBlockMember?.(selectedTarget.user_id);
                setBlockDialogOpen(false);
              }}
            >
              {stretch(tCircles("blockMemberDialog.confirmButton"))}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {otherMembers.map((member) => (
              <Chip
                key={member.user_id}
                selected={selectedTarget?.user_id === member.user_id}
                onClick={() => setSelectedTargetId(member.user_id)}
              >
                {member.display_name}
              </Chip>
            ))}
          </div>
          <p className="text-xs text-ink-secondary break-words">
            {stretch(tCircles("blockMemberDialog.body"))}
          </p>
        </div>
      </Dialog>

      {/* Report member inside circle Sheet (FR-GRP-6, API #40) */}
      <Sheet
        open={reportSheetOpen}
        inline={inlineModals}
        onClose={() => setReportSheetOpen(false)}
        title={stretch(tCircles("reportMemberSheet.title"))}
        description={stretch(tCircles("reportMemberSheet.description"))}
        closeLabel={tCommon("close")}
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-ink-secondary">
              {stretch(tCircles("reportMemberSheet.whoLabel"))}
            </span>
            <div className="flex flex-wrap gap-2">
              {otherMembers.map((member) => (
                <Chip
                  key={member.user_id}
                  selected={selectedTarget?.user_id === member.user_id}
                  onClick={() => setSelectedTargetId(member.user_id)}
                >
                  {member.display_name}
                </Chip>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-ink-secondary">
              {stretch(tSafety("report.reasonLabel"))}
            </span>
            <div className="flex flex-wrap gap-2">
              {REPORT_REASONS.map((item) => (
                <Chip
                  key={item}
                  selected={reportReason === item}
                  onClick={() => setReportReason(item)}
                >
                  {stretch(tSafety(`report.reasons.${item}`))}
                </Chip>
              ))}
            </div>
          </div>

          <TextField
            label={stretch(tSafety("report.noteLabel"))}
            placeholder={tSafety("report.notePlaceholder")}
            maxLength={REPORT_NOTE_MAX_LENGTH}
            value={reportNote}
            onChange={(e) => setReportNote(e.target.value)}
          />

          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button variant="quiet" onClick={() => setReportSheetOpen(false)}>
              {tCommon("cancel")}
            </Button>
            <Button
              variant="danger"
              disabled={!selectedTarget}
              onClick={() => {
                if (!selectedTarget) return;
                onReportMember?.({
                  reported_user_id: selectedTarget.user_id,
                  reason: reportReason,
                  note: reportNote.trim(),
                });
                setReportSheetOpen(false);
              }}
            >
              {stretch(tSafety("report.submitButton"))}
            </Button>
          </div>
        </div>
      </Sheet>

      {/* Host Close Circle confirmation */}
      <Dialog
        open={closeConfirmOpen}
        inline={inlineModals}
        onClose={() => setCloseConfirmOpen(false)}
        title={stretch(tCircles("host.closeConfirmTitle"))}
        description={stretch(tCircles("host.closeConfirmDescription"))}
        closeLabel={tCommon("close")}
        footer={
          <>
            <Button variant="quiet" onClick={() => setCloseConfirmOpen(false)}>
              {tCommon("cancel")}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setCloseConfirmOpen(false);
                onHostCloseCircle?.();
              }}
            >
              {stretch(tCircles("host.closeCircleButton"))}
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-secondary break-words">
          {stretch(tCircles("host.closeConfirmBody"))}
        </p>
      </Dialog>
    </section>
  );
}
