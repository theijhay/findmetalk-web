/**
 * Pure Circle logic: title validation, circular member orb layout, open-circle
 * cloud visibility gating, host checks, and always-visible safety controls
 * (Spec 7.8, Spec 9.8, FR-GRP-1 to FR-GRP-10, REC-2, API #36 to #40).
 *
 * Kept free of imports so the Node test runner can load it directly.
 */

export const CIRCLE_TITLE_MAX_LENGTH = 40;
export const DEFAULT_CIRCLE_MAX_SIZE = 8;

export type CircleType = "open" | "private";
export type CircleState = "forming" | "active" | "locked" | "ended";
export type CircleMemberRole = "host" | "member";

export type CircleAvatarId =
  | "avatar_01"
  | "avatar_02"
  | "avatar_03"
  | "avatar_04"
  | "avatar_05"
  | "avatar_06"
  | "avatar_07"
  | "avatar_08";

export interface CircleMember {
  readonly user_id: string;
  readonly display_name: string;
  readonly avatar_id: CircleAvatarId;
  readonly role: CircleMemberRole;
  readonly joined_at: string;
  readonly muted: boolean;
  readonly speaking?: boolean;
}

export interface CircleData {
  readonly id: string;
  readonly type: CircleType;
  readonly title: string | null;
  readonly language: string;
  readonly state: CircleState;
  readonly host_id: string;
  readonly max_size: number;
  readonly members: readonly CircleMember[];
  readonly recorded: boolean;
  readonly created_at: string;
}

export interface CircleInviteData {
  readonly id: string;
  readonly code?: string;
  readonly link?: string;
  readonly expires_at: string | null;
  readonly max_uses: number | null;
  readonly uses: number;
  readonly revoked_at: string | null;
}

export interface CircleMemberPreview {
  readonly display_name: string;
  readonly avatar_id: CircleAvatarId;
}

export interface CircleInvitePreview {
  readonly circle_id: string;
  readonly title: string | null;
  readonly type: CircleType;
  readonly language: string;
  readonly member_count: number;
  readonly members: readonly CircleMemberPreview[];
  readonly recorded: boolean;
}

export interface OpenCircleCloudSummary {
  readonly id: string;
  readonly title: string | null;
  readonly language: string;
  readonly member_count: number;
  readonly max_size: number;
  readonly members: readonly CircleMemberPreview[];
}

export interface CircleJoinRequest {
  readonly id: string;
  readonly user: {
    readonly user_id: string;
    readonly display_name: string;
    readonly avatar_id: CircleAvatarId;
    readonly languages: readonly string[];
    readonly status: {
      readonly preset: string | null;
      readonly custom: string | null;
    } | null;
  };
  readonly created_at: string;
}

export interface CircleSafetyAlert {
  readonly circle_id: string;
  readonly member_id: string;
}

export type CircleScreenPhase =
  | "sky_clusters"
  | "create"
  | "invite"
  | "join_preview"
  | "awaiting_approval"
  | "unavailable"
  | "in_circle"
  | "ended";

export const IN_CIRCLE_SAFETY_CONTROLS = [
  "mute",
  "leave",
  "report",
  "block",
] as const;

export type CircleSafetyControlId = (typeof IN_CIRCLE_SAFETY_CONTROLS)[number];

/**
 * Spec 7.8 step 3 / API #36: Circle title is optional, max 40 trimmed chars.
 */
export function validateCircleTitle(raw: string): {
  readonly valid: boolean;
  readonly normalized: string | null;
} {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return { valid: true, normalized: null };
  }
  return {
    valid: trimmed.length <= CIRCLE_TITLE_MAX_LENGTH,
    normalized: trimmed,
  };
}

/**
 * FR-GRP-2, FR-GRP-4: Private circles NEVER appear in the cloud. Locked, ended
 * or full open circles are also omitted from the open cloud feed.
 */
export function shouldShowCircleInCloud(
  circle: Pick<CircleData, "type" | "state" | "max_size" | "members">,
): boolean {
  if (circle.type !== "open") return false;
  if (circle.state === "locked" || circle.state === "ended") return false;
  return circle.members.length < circle.max_size;
}

export function isCircleHost(
  circle: Pick<CircleData, "host_id">,
  viewerUserId: string,
): boolean {
  return circle.host_id === viewerUserId;
}

export function getAlwaysVisibleCircleControls(
  phase: CircleScreenPhase,
): readonly CircleSafetyControlId[] {
  if (phase === "in_circle") {
    return IN_CIRCLE_SAFETY_CONTROLS;
  }
  return [];
}

export interface CircleOrbPosition {
  readonly xPercent: number;
  readonly yPercent: number;
}

/**
 * Spec 9.8: Places circle members evenly around a calm centre ring.
 */
export function computeCircleOrbPositions(count: number): CircleOrbPosition[] {
  const safeCount = Math.max(0, Math.min(count, DEFAULT_CIRCLE_MAX_SIZE));
  if (safeCount === 0) return [];
  if (safeCount === 1) return [{ xPercent: 50, yPercent: 50 }];

  const radiusX = safeCount <= 4 ? 32 : 36;
  const radiusY = safeCount <= 4 ? 32 : 35;

  return Array.from({ length: safeCount }, (_, index) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / safeCount;
    const xPercent = Math.round((50 + radiusX * Math.cos(angle)) * 10) / 10;
    const yPercent = Math.round((50 + radiusY * Math.sin(angle)) * 10) / 10;
    return { xPercent, yPercent };
  });
}

export function isInviteActive(invite: CircleInviteData): boolean {
  if (invite.revoked_at !== null) return false;
  if (invite.max_uses !== null && invite.uses >= invite.max_uses) return false;
  return true;
}
