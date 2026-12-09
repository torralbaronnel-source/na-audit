import { createFileRoute } from "@tanstack/react-router";
import Page from "@/features/na-audit/views/Timeline";

export const Route = createFileRoute("/timeline")({
  head: () => {
    const title = "Accountability Timeline" + " | Na-Audit";
    const description = "Follow an LGU’s published COA audit opinions and findings year by year.";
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
