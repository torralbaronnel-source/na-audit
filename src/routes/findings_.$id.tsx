import { createFileRoute } from "@tanstack/react-router";
import Page from "@/features/na-audit/views/FindingDetail";

export const Route = createFileRoute("/findings_/$id")({
  head: ({ params }) => {
    const title = "COA Finding Detail" + " — " + params.id + " | Na-Audit";
    const description =
      "Read an original COA audit observation, stated amount and source reference.";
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
