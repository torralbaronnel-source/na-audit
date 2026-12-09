import { createFileRoute } from "@tanstack/react-router";
import Page from "@/features/na-audit/views/About";

export const Route = createFileRoute("/about")({
  head: () => {
    const title = "About Na-Audit" + " | Na-Audit";
    const description =
      "Learn about Na-Audit, an independent Philippine civic-tech portal over public COA audit reports.";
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
