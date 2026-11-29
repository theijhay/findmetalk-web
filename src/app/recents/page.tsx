import { RecentsScreen } from "@/features/settings/components/recents-screen";

// Private Recents route (Spec 8.5, FR-RECENT-1 to FR-RECENT-3, API #30).
// Renders empty until wired to GET /api/v1/recents; fixtures are for /preview only.
export default function RecentsPage() {
  return <RecentsScreen />;
}
