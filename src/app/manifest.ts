import type { MetadataRoute } from "next";

import { SITE } from "@/config/site";
import { PWA_MANIFEST_ICONS } from "@/lib/pwa";

/**
 * Web App Manifest for installability on Android Chrome and desktop browsers
 * (Spec 7.1 step 8, Spec 9.6). `id` is pinned so a later change to `start_url`
 * updates the installed app instead of adding a second icon.
 *
 * Colour values mirror `--color-page` (#f7f5f0) and `--color-sky-top`
 * (#cde0f2) in `src/app/globals.css`.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: SITE.name,
    short_name: SITE.name,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f7f5f0",
    theme_color: "#cde0f2",
    icons: PWA_MANIFEST_ICONS.map((icon) => ({
      src: icon.src,
      sizes: icon.sizes,
      type: icon.type,
      purpose: icon.purpose,
    })),
  };
}
