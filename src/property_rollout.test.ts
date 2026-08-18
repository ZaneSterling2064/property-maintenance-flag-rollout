import { chooseMaintenancePath } from "./property_rollout.ts";

const request = { propertyId: "building-17", tenantId: "tenant-204", summary: "Leaking kitchen tap", documents: ["lease.pdf"], inspectionDue: "2026-09-01" };
const guided = chooseMaintenancePath(request, true);
const standard = chooseMaintenancePath(request, false);
if (guided.path !== "guided-maintenance") throw new Error("enabled tenants need the guided path");
if (standard.path !== "standard-maintenance") throw new Error("disabled tenants need the standard path");
if (guided.documents[0] !== "lease.pdf" || guided.inspectionDue !== "2026-09-01") throw new Error("property context was lost");
console.log("property rollout decision test passed");
