import { createFileRoute } from "@tanstack/react-router";
import Page from "@/features/na-audit/views/Dashboard";

export const Route = createFileRoute("/")({
  head: () => {
    const title = "Overview" + " | Na-Audit";
    const description =
      "Explore Philippine COA audit findings, LGU financial statements and national audit opinion trends.";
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
