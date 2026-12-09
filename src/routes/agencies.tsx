import { createFileRoute } from "@tanstack/react-router";
import Page from "@/features/na-audit/views/Agencies";

export const Route = createFileRoute("/agencies")({
  head: () => {
    const title = "Agencies & LGUs" + " | Na-Audit";
    const description =
      "Search Philippine provinces, cities and municipalities in the live BetterGov COA directory.";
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
