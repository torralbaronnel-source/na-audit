import { createFileRoute } from "@tanstack/react-router";
import Page from "@/features/na-audit/views/Opinions";

export const Route = createFileRoute("/opinions")({
  head: () => ({
    meta: [
      { title: "Opinion Explorer | Na-Audit" },
      {
        name: "description",
        content:
          "Filter Philippine LGUs by latest COA audit opinion (Unmodified, Qualified, Adverse, Disclaimer), type, region or name — live BetterGov data.",
      },
      { property: "og:title", content: "Opinion Explorer | Na-Audit" },
      {
        property: "og:description",
        content: "National COA opinion distribution and filterable LGU opinion list, CY 2008–2025.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
