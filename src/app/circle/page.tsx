import { CircleScreen } from "@/features/circles/components/circle-screen";

// Circle route (Spec 7.8, Spec 9.8, FR-GRP-1 to FR-GRP-10, REC-2).
// Starts on circle creation with zero fixture imports.
export default function CirclePage() {
  return <CircleScreen phase="create" />;
}
