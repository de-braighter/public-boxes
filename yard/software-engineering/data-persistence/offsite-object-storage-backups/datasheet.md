---
id: concept-offsite-object-storage-backups
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "{src,docs/deploy}/**"
summary: >-
  Nightly off-site PostgreSQL backups to OpenStack Swift object storage with a
  read-only dump role, a write-scoped application credential, server-side
  expiry, and SHA-256 read-back verification.
tags:
  - software-engineering
  - data-persistence
  - backup
  - postgres
  - object-storage
category: data-persistence
when_to_use:
  - "Services whose PostgreSQL databases and local dumps share one host or disk"
  - "Teams that need off-site copies without granting the host permission to delete them"
when_not_to_use:
  - "Managed databases whose provider already runs verified point-in-time recovery"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-node
  allowed_packages: []
  min_team_size: 1
  requires: []
  conflicts_with: []
---

# Off-Site PostgreSQL Backups to Swift Object Storage

A backup that lives on the same disk as its database disappears together with it. This Product Box moves nightly `pg_dump` copies into OpenStack Swift object storage. The host can only upload and read back its own backups, retention runs on the server, and every upload is verified before the job reports success. It complies with [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Off-site copies survive the loss of the host and its disk | Restores need network access to the object store |
| Server-side expiry removes the need for a delete permission on the host | Expired objects are gone; long-term archives need a separate container |
| SHA-256 read-back proves each uploaded copy before the job passes | Each nightly run downloads its uploads once more |

## Structural Datasheet

```mermaid
flowchart LR
  Timer["Nightly Timer"] --> Dump["pg_dump as read-only backup role (pg_read_all_data, BYPASSRLS)"]
  Dump --> Local["Local Dump (kept N days)"]
  Local --> Upload["PUT to Swift with X-Delete-After"]
  Upload --> Verify["GET and compare SHA-256"]
  Verify --> Journal["Journal Report (fail on mismatch)"]
```

## Mandatory Agent Rules

1. **Dump With a Read-Only Role:** Jobs MUST run `pg_dump` as a dedicated login role with `pg_read_all_data` and `BYPASSRLS`, MUST NOT run as a superuser, and MUST NOT reuse an application write role.
2. **Scope the Storage Credential:** Deployments MUST use a dedicated application credential limited to the backup container (via Keystone `access_rules`, or on Ceph RGW via a `reader`-only role, container ACLs, and an unshared `X-History-Location` container) and MUST verify empirically that the host credential receives `403` on other containers and cannot destroy archived copies.
3. **Expire on the Server:** Uploads MUST set `X-Delete-After` on every object instead of deleting old objects from the host.
4. **Verify Every Upload:** Jobs MUST read each uploaded object back, compare its SHA-256 digest with the local dump, and fail the run on any mismatch.
5. **Keep Secrets Out of Arguments:** Operators MUST pass the credential secret through a root-owned environment file (`files/offsite-backup.env.starter`) and MUST NOT pass secrets on the command line.

## DO and DON'T Examples

### DO: Upload With Server-Side Expiry and Verify

```ts
await fetch(`${objectStoreUrl}/${container}/${objectName}`, {
  method: "PUT",
  headers: { "x-auth-token": token, "x-delete-after": String(30 * 86_400) },
  body: dumpBytes,
});
const echoed = await fetch(`${objectStoreUrl}/${container}/${objectName}`, { headers: { "x-auth-token": token } });
assertSameSha256(dumpBytes, Buffer.from(await echoed.arrayBuffer()));
```

### DON'T: Dump as a Superuser and Prune Off-Site Copies From the Host

```sh
# Prohibited: superuser dumps and host-side deletes widen the blast radius of a compromised host.
sudo -u postgres pg_dumpall | swift upload backups - && swift delete backups old-dump
```
