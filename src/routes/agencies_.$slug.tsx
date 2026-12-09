import { createFileRoute } from "@tanstack/react-router";
import Page from "@/features/na-audit/views/AgencyProfile";

export const Route = createFileRoute("/agencies_/$slug")({
  head: ({ params }) => {
    const title = "Agency Audit Profile" + " — " + params.slug + " | Na-Audit";
    const description =
      "Inspect an LGU’s COA audit opinions, itemised findings and financial history.";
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
