import { createFileRoute } from "@tanstack/react-router";
import Page from "@/features/na-audit/views/RegionDetail";

export const Route = createFileRoute("/regions_/$code")({
  head: ({ params }) => {
    const title = "Region " + params.code + " | Na-Audit";
    const description =
      "Regional LGU financial trend, tier breakdown and roster from COA Annual Financial Reports via BetterGov.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Page,
});
