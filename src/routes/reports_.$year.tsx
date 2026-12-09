import { createFileRoute } from "@tanstack/react-router";
import Page from "@/features/na-audit/views/ReportDetail";

export const Route = createFileRoute("/reports_/$year")({
  head: ({ params }) => {
    const title = "Fiscal Year Audit Reports" + " — " + params.year + " | Na-Audit";
    const description = "Review a fiscal-year snapshot of Philippine LGU financial reports.";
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
