import type {
  CircleData,
  CircleInviteData,
  CircleInvitePreview,
  CircleJoinRequest,
  CircleSafetyAlert,
  OpenCircleCloudSummary,
} from "@/lib/circles";

/**
 * Fixtures for `/preview` only, shaped exactly like the schemas in
 * findmetalk-api #36 to #40 (Circles).
 *
 * Never import this file into production pages or CircleScreen.
 */

export const CIRCLE_VIEWER_USER_ID = "8b6e0c1a-4f2d-4e7b-9c3a-1d5f7e9b2c40";
export const CIRCLE_OTHER_HOST_ID = "f2a9d4c7-1b3e-4a6f-8d0c-5e7b9a1c3d62";

export const OPEN_CIRCLES_CLOUD_FIXTURE: readonly OpenCircleCloudSummary[] = [
  {
    id: "c4e6a8b0-2d4f-4b6a-8c0e-2f4a6c8e0b25",
    title: "Late night chat",
    language: "en",
    member_count: 3,
    max_size: 8,
    members: [
      { display_name: "Ada", avatar_id: "avatar_02" },
      { display_name: "Tolu", avatar_id: "avatar_07" },
      { display_name: "Musa", avatar_id: "avatar_04" },
    ],
  },
  {
    id: "d8f2b4a6-9c1e-4a3b-8d5f-1e7c9a3b5d71",
    title: "Yorùbá evening gist",
    language: "yo",
    member_count: 4,
    max_size: 8,
    members: [
      { display_name: "Damilola", avatar_id: "avatar_01" },
      { display_name: "Kemi", avatar_id: "avatar_05" },
      { display_name: "Seyi", avatar_id: "avatar_03" },
      { display_name: "Bola", avatar_id: "avatar_08" },
    ],
  },
];

export const CIRCLE_ACTIVE_HOST_FIXTURE: CircleData = {
  id: "c4e6a8b0-2d4f-4b6a-8c0e-2f4a6c8e0b25",
  type: "open",
  title: "Late night chat",
  language: "en",
  state: "active",
  host_id: CIRCLE_VIEWER_USER_ID,
  max_size: 8,
  members: [
    {
      user_id: CIRCLE_VIEWER_USER_ID,
      display_name: "Ada",
      avatar_id: "avatar_02",
      role: "host",
      joined_at: "2026-10-19T21:00:00Z",
      muted: false,
      speaking: false,
    },
    {
      user_id: CIRCLE_OTHER_HOST_ID,
      display_name: "Tolu",
      avatar_id: "avatar_07",
      role: "member",
      joined_at: "2026-10-19T21:02:00Z",
      muted: false,
      speaking: true,
    },
    {
      user_id: "c4e7b2d9-3a5f-4e8c-9b2d-7a1f6e3c8d45",
      display_name: "Musa",
      avatar_id: "avatar_04",
      role: "member",
      joined_at: "2026-10-19T21:03:00Z",
      muted: true,
      speaking: false,
    },
    {
      user_id: "e9a4d7c1-6b2e-4f5a-8c3d-1b7e9a4f2c68",
      display_name: "Amélie",
      avatar_id: "avatar_06",
      role: "member",
      joined_at: "2026-10-19T21:04:00Z",
      muted: false,
      speaking: false,
    },
    {
      user_id: "b7c3e9a1-5d8f-4b2c-9a4e-6f1d3c8b2a54",
      display_name: "Chinedu",
      avatar_id: "avatar_05",
      role: "member",
      joined_at: "2026-10-19T21:05:00Z",
      muted: false,
      speaking: false,
    },
  ],
  recorded: true,
  created_at: "2026-10-19T21:00:00Z",
};

export const CIRCLE_ACTIVE_MEMBER_FIXTURE: CircleData = {
  ...CIRCLE_ACTIVE_HOST_FIXTURE,
  host_id: CIRCLE_OTHER_HOST_ID,
  members: CIRCLE_ACTIVE_HOST_FIXTURE.members.map((member) => ({
    ...member,
    role: member.user_id === CIRCLE_OTHER_HOST_ID ? "host" : "member",
  })),
};

export const CIRCLE_LOCKED_FIXTURE: CircleData = {
  ...CIRCLE_ACTIVE_HOST_FIXTURE,
  type: "private",
  title: "Final year study group",
  state: "locked",
};

export const CIRCLE_INVITES_FIXTURE: readonly CircleInviteData[] = [
  {
    id: "6e8a0c2e-4f6b-4d8f-a0c2-e4f6b8d0a245",
    code: "QX7M9T2KPA4W",
    link: "https://findmetalk.example/c/QX7M9T2KPA4W",
    expires_at: "2026-10-20T21:04:05Z",
    max_uses: 10,
    uses: 3,
    revoked_at: null,
  },
  {
    id: "2b4d6f8a-0c2e-4b6d-8f0a-2c4e6a8c0e11",
    expires_at: "2026-10-19T23:00:00Z",
    max_uses: 5,
    uses: 5,
    revoked_at: "2026-10-19T20:15:00Z",
  },
];

export const CIRCLE_JOIN_PREVIEW_FIXTURE: CircleInvitePreview = {
  circle_id: CIRCLE_ACTIVE_HOST_FIXTURE.id,
  title: "Final year study group",
  type: "private",
  language: "en",
  member_count: 4,
  members: [
    { display_name: "Ada", avatar_id: "avatar_02" },
    { display_name: "Tolu", avatar_id: "avatar_07" },
    { display_name: "Musa", avatar_id: "avatar_04" },
    { display_name: "Amélie", avatar_id: "avatar_06" },
  ],
  recorded: true,
};

export const CIRCLE_JOIN_REQUESTS_FIXTURE: readonly CircleJoinRequest[] = [
  {
    id: "7f9b1d3f-5a7c-4e9a-b1d3-f5a7c9e1b356",
    user: {
      user_id: "9a1c3e5b-7d9f-4a1c-8e3b-5d7f9a1c3e51",
      display_name: "Ngozi",
      avatar_id: "avatar_03",
      languages: ["en", "ig"],
      status: { preset: "just_chat", custom: null },
    },
    created_at: "2026-10-19T21:06:00Z",
  },
  {
    id: "3d5f7a9c-1b3e-4d5f-9a7c-1b3e5d7f9a12",
    user: {
      user_id: "5c7e9a1b-3d5f-4c7e-9a1b-3d5f7a9c1b30",
      display_name: "Ibrahim",
      avatar_id: "avatar_01",
      languages: ["ha", "en"],
      status: { preset: "happy_to_listen", custom: null },
    },
    created_at: "2026-10-19T21:07:00Z",
  },
];

export const CIRCLE_SAFETY_ALERT_FIXTURE: CircleSafetyAlert = {
  circle_id: CIRCLE_ACTIVE_HOST_FIXTURE.id,
  member_id: "b7c3e9a1-5d8f-4b2c-9a4e-6f1d3c8b2a54",
};
