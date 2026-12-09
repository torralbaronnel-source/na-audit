import { createFileRoute } from "@tanstack/react-router";
import Page from "@/features/na-audit/views/OfficeReport";

export const Route = createFileRoute("/agencies_/$slug_/report")({
  head: ({ params }) => {
    const title = "Office Summary Report — " + params.slug + " | Na-Audit";
    const description =
      "Printable evidence summary of one office/LGU: COA financial history (assets, liabilities, equity), audit opinions, itemised findings with amounts and pages, via BetterGov. Descriptive signals only.";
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
