import { createFileRoute } from "@tanstack/react-router";
import Page from "@/features/na-audit/views/PdfReader";

export const Route = createFileRoute("/pdf-reader")({
  head: () => ({
    meta: [
      { title: "COA PDF Reader | Na-Audit" },
      {
        name: "description",
        content:
          "Open a COA report PDF from your device and extract/search its text locally in the browser. Nothing is uploaded.",
      },
      { property: "og:title", content: "COA PDF Reader | Na-Audit" },
      {
        property: "og:description",
        content: "Browser-only PDF text extraction for official COA report volumes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
