import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

import {
  buildLocaleCookieValue,
  canCallRecent,
  formatRecentDate,
  MAX_RECENTS_COUNT,
  normalizeRecentsList,
  removeRecentById,
  SETTINGS_SUPPORTED_LOCALES,
} from "../src/lib/settings.ts";

const ROOT = path.resolve(import.meta.dirname, "..");

test("FR-RECENT-1, API #30: recents are ordered newest-first and capped at 50 entries", () => {
  const raw = Array.from({ length: 65 }, (_, index) => ({
    user_id: `u-${index}`,
    display_name: `User ${index}`,
    avatar_id: "avatar_01" as const,
    last_call_at: new Date(Date.UTC(2026, 9, 1, 0, index)).toISOString(),
    is_open: index % 2 === 0,
  }));

  const normalized = normalizeRecentsList(raw);
  assert.equal(normalized.length, MAX_RECENTS_COUNT);
  assert.equal(normalized[0]?.user_id, "u-64");
  assert.equal(normalized[49]?.user_id, "u-15");
});

test("FR-RECENT-2, FR-RECENT-3: calling a recent requires both person and viewer open; removal filters by id", () => {
  assert.deepEqual(canCallRecent({ is_open: true }, true), {
    allowed: true,
    reason: null,
  });
  assert.deepEqual(canCallRecent({ is_open: false }, true), {
    allowed: false,
    reason: "person_closed",
  });
  assert.deepEqual(canCallRecent({ is_open: true }, false), {
    allowed: false,
    reason: "viewer_closed",
  });

  const remaining = removeRecentById(
    [
      {
        user_id: "u1",
        display_name: "Ada",
        avatar_id: "avatar_02",
        last_call_at: "2026-10-19T21:00:00Z",
        is_open: true,
      },
      {
        user_id: "u2",
        display_name: "Tolu",
        avatar_id: "avatar_07",
        last_call_at: "2026-10-18T21:00:00Z",
        is_open: false,
      },
    ],
    "u1",
  );
  assert.deepEqual(
    remaining.map((r) => r.user_id),
    ["u2"],
  );
  assert.equal(formatRecentDate("2026-10-19T21:04:05Z"), "2026-10-19");
});

test("Spec 8.7, 9.6: language switcher covers all 6 supported locales and writes NEXT_LOCALE cookie", () => {
  assert.deepEqual(SETTINGS_SUPPORTED_LOCALES, [
    "en",
    "pcm",
    "yo",
    "ha",
    "ig",
    "fr",
  ]);
  for (const locale of SETTINGS_SUPPORTED_LOCALES) {
    assert.match(
      buildLocaleCookieValue(locale),
      new RegExp(`^NEXT_LOCALE=${locale}; Path=/; Max-Age=\\d+; SameSite=Lax$`),
    );
  }
});

test("API #46, #47, REC-6 and no-fake-people: email error key, deletion retention notice in needs-review, no fixture imports", () => {
  const en = JSON.parse(
    readFileSync(path.join(ROOT, "messages/en.json"), "utf8"),
  ) as { errors: { auth: Record<string, string> } };
  const needsReview = JSON.parse(
    readFileSync(path.join(ROOT, "messages/needs-review.json"), "utf8"),
  ) as Record<string, string>;

  assert.ok((en.errors.auth.email_unavailable ?? "").length > 0);
  assert.equal(needsReview["settings.account.deleteRetentionNotice"], "REC-6");

  const productionFiles = [
    "src/features/settings/components/recents-screen.tsx",
    "src/features/settings/components/settings-screen.tsx",
    "src/app/recents/page.tsx",
    "src/app/settings/page.tsx",
  ];
  for (const rel of productionFiles) {
    const src = readFileSync(path.join(ROOT, rel), "utf8");
    assert.doesNotMatch(
      src,
      /from\s+["'][^"']*fixtures["']/,
      `${rel} must never import fixtures`,
    );
  }
});
