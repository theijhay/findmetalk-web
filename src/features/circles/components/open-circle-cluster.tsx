"use client";

import { useTranslations } from "next-intl";
import * as React from "react";

import { Avatar, Button, Card } from "@/components/ui";
import type { OpenCircleCloudSummary } from "@/lib/circles";

export interface OpenCircleClusterProps {
  readonly circle: OpenCircleCloudSummary;
  readonly onSelect: (circleId: string) => void;
  readonly stretch?: (text: string) => string;
}

/**
 * Open Circle rendered in the sky as a cluster of orbs joined by a soft ring,
 * showing its title, language and participant count (Spec 9.8, FR-CLOUD-8).
 *
 * Private circles are never rendered here (FR-GRP-2).
 */
export function OpenCircleCluster({
  circle,
  onSelect,
  stretch = (v) => v,
}: OpenCircleClusterProps) {
  const tCircles = useTranslations("circles");
  const tLang = useTranslations("languages");

  const title = circle.title || tCircles("untitledOpen");
  const languageLabel = tLang.has(circle.language)
    ? tLang(circle.language)
    : circle.language;
  const visibleMembers = circle.members.slice(0, 4);

  return (
    <Card className="flex flex-col items-center gap-4 bg-surface/85 text-center backdrop-blur-md">
      {/* Cluster of orbs joined by a soft ring */}
      <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-dashed border-accent/45 bg-sky-glow/10 p-3">
        <div className="grid grid-cols-2 gap-1.5">
          {visibleMembers.map((member, index) => (
            <Avatar
              key={`${member.display_name}-${index}`}
              presetId={member.avatar_id}
              allowPhoto={false}
              size="sm"
              label={member.display_name}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-col items-center gap-1">
        <h3 className="text-base font-semibold text-ink break-words">
          {stretch(title)}
        </h3>
        <p className="text-xs font-medium text-ink-secondary break-words">
          {tCircles("clusterMeta", {
            language: languageLabel,
            count: circle.member_count,
            max: circle.max_size,
          })}
        </p>
      </div>

      <Button
        variant="secondary"
        fullWidth
        onClick={() => onSelect(circle.id)}
      >
        {stretch(tCircles("askToJoinButton"))}
      </Button>
    </Card>
  );
}
