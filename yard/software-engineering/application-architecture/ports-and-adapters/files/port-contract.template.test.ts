import assert from "node:assert/strict";
import test from "node:test";
import {
  ResourceNotFoundError,
  bindReadDomainService,
  createBiDirectionalMapper,
  type CreateOutPort,
  type ReadOutPort,
} from "./ports-and-adapters.starter.ts";

// Shared Out-Port Contract Test Template: run the exact same contract suite
// against your fast in-memory fake AND your real SQL/gRPC adapter testcontainer.

export interface ActivityDomainModel {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly active: boolean;
}

interface ActivityPersistenceRow {
  readonly row_id: string;
  readonly activity_code: string;
  readonly display_name: string;
  readonly is_active: number;
}

export interface ActivityPortBundle {
  readonly createOutPort: CreateOutPort<ActivityDomainModel>;
  readonly readOutPort: ReadOutPort<ActivityDomainModel, string>;
}

const activityRowMapper = createBiDirectionalMapper<
  ActivityDomainModel,
  ActivityPersistenceRow
>({
  toRight: (domain) => ({
    row_id: domain.id,
    activity_code: domain.code,
    display_name: domain.name,
    is_active: domain.active ? 1 : 0,
  }),
  toLeft: (row) => ({
    id: row.row_id,
    code: row.activity_code,
    name: row.display_name,
    active: row.is_active === 1,
  }),
});

export function createInMemoryActivityPorts(): ActivityPortBundle {
  const rowByIdentifier = new Map<string, ActivityPersistenceRow>();
  return {
    createOutPort: {
      async create(activity: ActivityDomainModel): Promise<ActivityDomainModel> {
        const persistedRow = activityRowMapper.toRight(activity);
        rowByIdentifier.set(persistedRow.row_id, persistedRow);
        return activityRowMapper.toLeft(persistedRow);
      },
    },
    readOutPort: {
      async read(activityId: string): Promise<ActivityDomainModel | undefined> {
        const matchedRow = rowByIdentifier.get(activityId);
        return matchedRow ? activityRowMapper.toLeft(matchedRow) : undefined;
      },
    },
  };
}

export function registerActivityOutPortContractSuite(
  adapterLabel: string,
  createPorts: () => Promise<ActivityPortBundle> | ActivityPortBundle,
): void {
  test(`${adapterLabel}: create and read round-trip preserves domain fields`, async () => {
    const ports = await createPorts();
    const created = await ports.createOutPort.create({
      id: "act-001",
      code: "DEV",
      name: "Software Engineering",
      active: true,
    });
    assert.equal(created.code, "DEV");
    const loaded = await ports.readOutPort.read("act-001");
    assert.deepEqual(loaded, created);
  });

  test(`${adapterLabel}: readOutPort returns undefined when absent and ReadDomainService throws ResourceNotFoundError`, async () => {
    const ports = await createPorts();
    const missing = await ports.readOutPort.read("missing-id");
    assert.equal(missing, undefined);

    const readService = bindReadDomainService(ports.readOutPort);
    await assert.rejects(
      () => readService.read("missing-id"),
      (caught: unknown) =>
        caught instanceof ResourceNotFoundError &&
        caught.errorCode === "resource.not.found",
    );
  });
}

registerActivityOutPortContractSuite("in-memory-activity-fake", createInMemoryActivityPorts);
