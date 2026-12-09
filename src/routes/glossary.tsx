import { createFileRoute } from "@tanstack/react-router";
import Page from "@/features/na-audit/views/Glossary";

export const Route = createFileRoute("/glossary")({
  head: () => ({
    meta: [
      { title: "Audit Terms — Paliwanag | Na-Audit" },
      {
        name: "description",
        content:
          "COA audit terms explained in plain English and conversational Tagalog — for students and researchers. Opinions, finding categories, assets, liabilities, equity, disallowance, and more.",
      },
      { property: "og:title", content: "Audit Terms — Paliwanag | Na-Audit" },
      {
        property: "og:description",
        content: "Layman translations of COA audit terms, opinions and finding categories.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
