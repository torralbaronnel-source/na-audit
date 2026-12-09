import { createFileRoute } from "@tanstack/react-router";
import Page from "@/features/na-audit/views/Recommendations";

export const Route = createFileRoute("/recommendations")({
  head: () => {
    const title = "Recommendation Tracker" + " | Na-Audit";
    const description =
      "Review documented evidence and unverified recurring finding categories without inferring implementation.";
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
