import { createFileRoute } from "@tanstack/react-router";
import Page from "@/features/na-audit/views/Findings";

export const Route = createFileRoute("/findings")({
  head: () => {
    const title = "Audit Findings" + " | Na-Audit";
    const description =
      "Search original COA observations by agency, fiscal year, category and stated amount.";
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
