import { createFileRoute } from "@tanstack/react-router";
import Page from "@/features/na-audit/views/Regions";

export const Route = createFileRoute("/regions")({
  head: () => ({
    meta: [
      { title: "Regions | Na-Audit" },
      {
        name: "description",
        content:
          "Explore all 18 Philippine regions: LGU assets, revenue, equity and CY 2025 audit opinion rates from COA data via BetterGov.",
      },
      { property: "og:title", content: "Regions | Na-Audit" },
      {
        property: "og:description",
        content: "Regional COA financial summaries and LGU rosters, CY 2002–2025.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
