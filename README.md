# A gradual maintenance rollout for property teams

The decision is deliberately small: keep the existing maintenance path as the default, then send 25% of tenants to a guided path while carrying the maintenance request, tenant documents, and inspection reminder together. Infrai keeps that flag control behind one API key, so the example has one boundary to copy into a course project or a property service.

## Run the working example first

The runnable entry point provisions `property-guided-maintenance` with `default_value: false`, publishes a 25 percent rollout, asks `flags.is_enabled` for `tenant-204`, and prints the selected path with its property data.

```bash
export INFRAI_API_KEY=your-key
npm start
```

The program expects a successful response envelope with `ok` and `data`; an unsuccessful envelope becomes an exception, and a 429 response waits using `Retry-After` or exponential backoff before trying again. The request body uses a stable flag key, so repeating the publish step describes the same named flag.

## Read the teaching example

Open `src/property_rollout.ts` at `chooseMaintenancePath`. That pure function is the lesson's business decision: a boolean flag changes the workflow label while the maintenance request remains intact. `publishPropertyRollout` shows the two API writes, and `routeMaintenance` shows the tenant identifier passed to the flag evaluation.

The input is a `MaintenanceRequest` with `propertyId`, `tenantId`, `summary`, `documents`, and `inspectionDue`. With `enabled: true`, the expected result has `path: "guided-maintenance"`; with `false`, it has `path: "standard-maintenance"`.

## Verify the decision locally

The focused test does not need a network key because it exercises the domain decision directly:

```bash
npm test
```

It checks both flag outcomes and confirms that the tenant document and inspection date survive the transition. The one real gotcha is keeping flag evaluation at the boundary: the pure decision stays easy to test, while the API call remains a replaceable input.

## API shape used here

The thin client sends explicit HTTP methods and `Authorization: Bearer` from `INFRAI_API_KEY`. The exact calls are `infrai.flags.set` (`POST /v1/flags/set`), `infrai.flags.rollout` (`POST /v1/flags/rollout/{key}`), and `infrai.flags.is_enabled` (`GET /v1/flags/is_enabled/{key}`). No SDK is needed; this is a plain HTTP pattern a TypeScript learner can follow.

## Before you deploy: Property Maintenance Flag Rollout

The example above is intentionally minimal. A few things to wire up for real use: The details below apply to Property Maintenance Flag Rollout.

**Account & key**

**Property Maintenance Flag Rollout:** One key from the [Infrai console](https://infrai.cc) (Google/GitHub sign-in, **$2 sign-up credit**) covers every capability under one wallet and one bill. Account, credit and limits: https://docs.infrai.cc.
