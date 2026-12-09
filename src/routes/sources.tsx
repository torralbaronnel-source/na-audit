import { createFileRoute } from "@tanstack/react-router";
import Page from "@/features/na-audit/views/Sources";

export const Route = createFileRoute("/sources")({
  head: () => {
    const title = "Sources & Methodology" + " | Na-Audit";
    const description =
      "Inspect Na-Audit data sources, live BetterGov availability, accounting eras and limitations.";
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
