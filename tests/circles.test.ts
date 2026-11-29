import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

import {
  CIRCLE_TITLE_MAX_LENGTH,
  computeCircleOrbPositions,
  getAlwaysVisibleCircleControls,
  isCircleHost,
  isInviteActive,
  shouldShowCircleInCloud,
  validateCircleTitle,
} from "../src/lib/circles.ts";

const ROOT = path.resolve(import.meta.dirname, "..");

test("FR-GRP-1, API #36: circle title is optional and capped at 40 characters", () => {
  assert.deepEqual(validateCircleTitle("   "), { valid: true, normalized: null });
  assert.deepEqual(validateCircleTitle("  Late night study  "), {
    valid: true,
    normalized: "Late night study",
  });
  assert.equal(
    validateCircleTitle("x".repeat(CIRCLE_TITLE_MAX_LENGTH + 1)).valid,
    false,
  );
});

test("FR-GRP-2, FR-GRP-4: private, locked, ended and full circles never appear in the open cloud", () => {
  const baseMember = {
    user_id: "u1",
    display_name: "Ada",
    avatar_id: "avatar_02" as const,
    role: "host" as const,
    joined_at: "2026-10-19T21:00:00Z",
    muted: false,
  };

  assert.equal(
    shouldShowCircleInCloud({
      type: "open",
      state: "active",
      max_size: 8,
      members: [baseMember],
    }),
    true,
  );
  assert.equal(
    shouldShowCircleInCloud({
      type: "private",
      state: "active",
      max_size: 8,
      members: [baseMember],
    }),
    false,
  );
  assert.equal(
    shouldShowCircleInCloud({
      type: "open",
      state: "locked",
      max_size: 8,
      members: [baseMember],
    }),
    false,
  );
  assert.equal(
    shouldShowCircleInCloud({
      type: "open",
      state: "active",
      max_size: 1,
      members: [baseMember],
    }),
    false,
  );
});

test("Spec 9.8: computeCircleOrbPositions places 1 to 8 members around a calm centre ring", () => {
  assert.equal(computeCircleOrbPositions(0).length, 0);
  assert.deepEqual(computeCircleOrbPositions(1), [{ xPercent: 50, yPercent: 50 }]);

  const ring = computeCircleOrbPositions(6);
  assert.equal(ring.length, 6);
  for (const pt of ring) {
    assert.ok(pt.xPercent >= 10 && pt.xPercent <= 90);
    assert.ok(pt.yPercent >= 10 && pt.yPercent <= 90);
  }
});

test("Spec 7.8, FR-GRP-5, FR-GRP-6, API #37: host checks, invite state, and always-visible safety controls", () => {
  assert.equal(isCircleHost({ host_id: "u1" }, "u1"), true);
  assert.equal(isCircleHost({ host_id: "u1" }, "u2"), false);

  assert.deepEqual(getAlwaysVisibleCircleControls("in_circle"), [
    "mute",
    "leave",
    "report",
    "block",
  ]);
  assert.deepEqual(getAlwaysVisibleCircleControls("create"), []);

  assert.equal(
    isInviteActive({
      id: "i1",
      expires_at: null,
      max_uses: 5,
      uses: 2,
      revoked_at: null,
    }),
    true,
  );
  assert.equal(
    isInviteActive({
      id: "i2",
      expires_at: null,
      max_uses: 5,
      uses: 5,
      revoked_at: null,
    }),
    false,
  );
  assert.equal(
    isInviteActive({
      id: "i3",
      expires_at: null,
      max_uses: null,
      uses: 0,
      revoked_at: "2026-10-19T21:00:00Z",
    }),
    false,
  );
});

test("Spec 9.8, REC-2, no-fake-people: no talk-time rankings, no host crown, recording notice in needs-review, no fixture imports", () => {
  const inCircleSrc = readFileSync(
    path.join(ROOT, "src/features/circles/components/in-circle-view.tsx"),
    "utf8",
  );
  const circleScreenSrc = readFileSync(
    path.join(ROOT, "src/features/circles/components/circle-screen.tsx"),
    "utf8",
  );
  const circlePageSrc = readFileSync(
    path.join(ROOT, "src/app/circle/page.tsx"),
    "utf8",
  );
  const en = JSON.parse(
    readFileSync(path.join(ROOT, "messages/en.json"), "utf8"),
  ) as { circles: unknown };
  const needsReview = JSON.parse(
    readFileSync(path.join(ROOT, "messages/needs-review.json"), "utf8"),
  ) as Record<string, string>;

  const strippedInCircle = inCircleSrc
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");
  assert.doesNotMatch(JSON.stringify(en.circles).toLowerCase(), /talked most|leaderboard|crown/);
  assert.doesNotMatch(strippedInCircle.toLowerCase(), /crown|talked most/);
  assert.equal(needsReview["circles.joinPreview.recordingNotice"], "REC-2");

  assert.doesNotMatch(circleScreenSrc, /from\s+["'][^"']*fixtures["']/);
  assert.doesNotMatch(circlePageSrc, /from\s+["'][^"']*fixtures["']/);
});
