import { createFileRoute } from "@tanstack/react-router";
import Page from "@/features/na-audit/views/Reports";

export const Route = createFileRoute("/reports")({
  head: () => {
    const title = "COA Annual Audit Reports" + " | Na-Audit";
    const description =
      "Browse COA annual financial report sets by fiscal year and accounting standard.";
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
