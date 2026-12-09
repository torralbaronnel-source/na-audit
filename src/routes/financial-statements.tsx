import { createFileRoute } from "@tanstack/react-router";
import Page from "@/features/na-audit/views/Financials";

export const Route = createFileRoute("/financial-statements")({
  head: () => {
    const title = "Financial Statements" + " | Na-Audit";
    const description =
      "Compare two to five Philippine LGUs using live COA financial statements via BetterGov.";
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
