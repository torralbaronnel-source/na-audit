import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it.each([
    ["/", "/"],
    ["/agencies", "/agencies"],
    ["/agencies/province-cebu", "/agencies_/$slug"],
    ["/agencies/province-cebu/report", "/agencies_/$slug_/report"],
    ["/regions", "/regions"],
    ["/regions/NCR", "/regions_/$code"],
    ["/pdf-reader", "/pdf-reader"],
    ["/opinions", "/opinions"],
    ["/glossary", "/glossary"],
    ["/reports", "/reports"],
    ["/reports/2025", "/reports_/$year"],
    ["/findings", "/findings"],
    ["/findings/province-cebu-2025-0", "/findings_/$id"],
    ["/recommendations", "/recommendations"],
    ["/timeline", "/timeline"],
    ["/financial-statements", "/financial-statements"],
    ["/sources", "/sources"],
    ["/about", "/about"],
  ])("preserves the imported page at %s", (path, id) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes(path).at(-1)?.routeId).toBe(id);
  });
});
