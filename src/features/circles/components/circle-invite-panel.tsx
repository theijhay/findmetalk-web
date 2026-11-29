"use client";

import { useTranslations } from "next-intl";
import * as React from "react";

import { Button, Card, Select } from "@/components/ui";
import { type CircleInviteData, isInviteActive } from "@/lib/circles";

export interface CircleInvitePanelProps {
  readonly circleTitle: string;
  readonly invites: readonly CircleInviteData[];
  readonly onGenerateInvite?: (options: {
    readonly expires_in_hours: number | null;
    readonly max_uses: number | null;
  }) => void;
  readonly onRevokeInvite?: (inviteId: string) => void;
  readonly onDone?: () => void;
  readonly stretch?: (text: string) => string;
}

/**
 * Private circle invite management: link and code, optional expiry and use
 * limit, copy, and revoke (Spec 7.8, FR-GRP-2, API #37).
 */
export function CircleInvitePanel({
  circleTitle,
  invites,
  onGenerateInvite,
  onRevokeInvite,
  onDone,
  stretch = (v) => v,
}: CircleInvitePanelProps) {
  const tCircles = useTranslations("circles");
  const tCommon = useTranslations("common");

  const [expiryHours, setExpiryHours] = React.useState("24");
  const [maxUses, setMaxUses] = React.useState("10");
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [revokedIds, setRevokedIds] = React.useState<readonly string[]>([]);

  const expiryOptions = React.useMemo(
    () => [
      { value: "24", label: tCircles("invite.expiry24h") },
      { value: "72", label: tCircles("invite.expiry72h") },
      { value: "", label: tCircles("invite.expiryNone") },
    ],
    [tCircles],
  );

  const maxUsesOptions = React.useMemo(
    () => [
      { value: "5", label: tCircles("invite.maxUsesCount", { count: 5 }) },
      { value: "10", label: tCircles("invite.maxUsesCount", { count: 10 }) },
      { value: "", label: tCircles("invite.maxUsesUnlimited") },
    ],
    [tCircles],
  );

  const handleCopy = (id: string, value: string) => {
    setCopiedId(id);
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(value).catch(() => {});
    }
  };

  return (
    <Card elevated className="mx-auto flex w-full max-w-xl flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-bold text-ink break-words">
          {stretch(tCircles("invite.title", { title: circleTitle }))}
        </h1>
        <p className="text-sm text-ink-secondary break-words">
          {stretch(tCircles("invite.subtitle"))}
        </p>
      </div>

      {/* Create / regenerate invite options */}
      <div className="grid gap-3 rounded-[var(--radius-control)] border border-line bg-surface-sunken p-4 sm:grid-cols-2">
        <Select
          label={stretch(tCircles("invite.expiryLabel"))}
          options={expiryOptions}
          value={expiryHours}
          onChange={(e) => setExpiryHours(e.target.value)}
        />
        <Select
          label={stretch(tCircles("invite.maxUsesLabel"))}
          options={maxUsesOptions}
          value={maxUses}
          onChange={(e) => setMaxUses(e.target.value)}
        />
        <div className="sm:col-span-2">
          <Button
            variant="primary"
            fullWidth
            onClick={() =>
              onGenerateInvite?.({
                expires_in_hours: expiryHours ? Number(expiryHours) : null,
                max_uses: maxUses ? Number(maxUses) : null,
              })
            }
          >
            {stretch(tCircles("invite.generateButton"))}
          </Button>
        </div>
      </div>

      {/* Existing invite links and codes */}
      <ul className="flex flex-col gap-3">
        {invites.map((invite) => {
          const isRevoked =
            !isInviteActive(invite) || revokedIds.includes(invite.id);
          return (
            <li
              key={invite.id}
              className="flex flex-col gap-3 rounded-[var(--radius-control)] border border-line bg-surface-raised p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink-secondary">
                  {invite.code
                    ? tCircles("invite.codeLabel", { code: invite.code })
                    : tCircles("invite.savedInviteLabel")}
                </span>
                <span className="rounded-[var(--radius-pill)] border border-line bg-surface px-2.5 py-0.5 text-xs font-medium text-ink-secondary">
                  {stretch(
                    isRevoked
                      ? tCircles("invite.statusRevoked")
                      : tCircles("invite.statusActive"),
                  )}
                </span>
              </div>

              {invite.link ? (
                <p className="rounded-[var(--radius-sm)] bg-surface-sunken px-3 py-2 font-mono text-xs text-ink break-all">
                  {invite.link}
                </p>
              ) : null}

              <p className="text-xs text-ink-muted break-words">
                {invite.max_uses !== null
                  ? tCircles("invite.usesLimited", {
                      uses: invite.uses,
                      max: invite.max_uses,
                    })
                  : tCircles("invite.usesUnlimited", { uses: invite.uses })}
              </p>

              {!isRevoked ? (
                <div className="flex flex-wrap items-center gap-2">
                  {invite.link ? (
                    <Button
                      variant="secondary"
                      onClick={() => handleCopy(invite.id, invite.link!)}
                    >
                      {stretch(
                        copiedId === invite.id
                          ? tCircles("invite.copiedButton")
                          : tCircles("invite.copyLinkButton"),
                      )}
                    </Button>
                  ) : null}
                  {invite.code ? (
                    <Button
                      variant="secondary"
                      onClick={() => handleCopy(`${invite.id}-code`, invite.code!)}
                    >
                      {stretch(
                        copiedId === `${invite.id}-code`
                          ? tCircles("invite.copiedButton")
                          : tCircles("invite.copyCodeButton"),
                      )}
                    </Button>
                  ) : null}
                  <Button
                    variant="quiet"
                    onClick={() => {
                      setRevokedIds((prev) => [...prev, invite.id]);
                      onRevokeInvite?.(invite.id);
                    }}
                  >
                    {stretch(tCircles("invite.revokeButton"))}
                  </Button>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>

      {onDone ? (
        <div className="border-t border-line pt-4">
          <Button variant="secondary" fullWidth onClick={onDone}>
            {tCommon("close")}
          </Button>
        </div>
      ) : null}
    </Card>
  );
}
