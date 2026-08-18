const BASE_URL = "https://api.infrai.cc";
async function request(method: string, path: string, body?: Record<string, unknown>) {
  const apiKey = process.env.INFRAI_API_KEY;
  if (!apiKey) throw new Error("Set INFRAI_API_KEY before running the example.");
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (response.status === 429) {
      const retryAfter = Number(response.headers.get("Retry-After") ?? 0);
      const delay = retryAfter > 0 ? retryAfter * 1000 : 250 * 2 ** attempt;
      await new Promise((resolve) => setTimeout(resolve, delay));
      continue;
    }
    const envelope = await response.json();
    if (!envelope.ok) throw new Error(String(envelope.error ?? "Infrai request failed"));
    return envelope.data;
  }
  throw new Error("Infrai request was rate limited after four attempts.");
}

export type MaintenanceRequest = {
  propertyId: string;
  tenantId: string;
  summary: string;
  documents: string[];
  inspectionDue: string;
};

export function chooseMaintenancePath(request: MaintenanceRequest, enabled: boolean) {
  return {
    propertyId: request.propertyId,
    tenantId: request.tenantId,
    summary: request.summary,
    documents: request.documents,
    inspectionDue: request.inspectionDue,
    path: enabled ? "guided-maintenance" : "standard-maintenance",
  };
}

export const infrai = {
  flags: {
    set: (payload: Record<string, unknown>) => request("POST", "/v1/flags/set", payload),
    rollout: (key: string, payload: Record<string, unknown>) => request("POST", `/v1/flags/rollout/${encodeURIComponent(key)}`, payload),
    is_enabled: (key: string, userId: string) => request("GET", `/v1/flags/is_enabled/${encodeURIComponent(key)}?user_id=${encodeURIComponent(userId)}`),
  },
};

export async function publishPropertyRollout() {
  const key = "property-guided-maintenance";
  await infrai.flags.set({ key, type: "bool", default_value: false, enabled: true });
  await infrai.flags.rollout(key, { percentage: 25, salt: key, sticky_unit: "user_id", version: 1 });
  return { key, percentage: 25 };
}

export async function routeMaintenance(request: MaintenanceRequest) {
  const enabled = Boolean(await infrai.flags.is_enabled("property-guided-maintenance", request.tenantId));
  return chooseMaintenancePath(request, enabled);
}

if (import.meta.main) {
  const published = await publishPropertyRollout();
  const result = await routeMaintenance({ propertyId: "building-17", tenantId: "tenant-204", summary: "Leaking kitchen tap", documents: ["lease.pdf"], inspectionDue: "2026-09-01" });
  console.log(JSON.stringify({ published, result }, null, 2));
}
