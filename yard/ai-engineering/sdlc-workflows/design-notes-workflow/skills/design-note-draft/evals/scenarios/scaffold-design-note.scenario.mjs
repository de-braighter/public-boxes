import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { runScaffoldDesignNote } from "../../scripts/scaffold-design-note.mjs";

export async function runScenario({ tempDir }) {
  const dryPreview = await runScaffoldDesignNote(
    [
      "node",
      "scaffold-design-note.mjs",
      "--dry-run",
      "--dir",
      "docs/design-notes",
      "--slug",
      "event-outbox",
      "--title",
      "Transactional Event Outbox",
      "--summary",
      "Persists domain events atomically in PostgreSQL before Kafka relay.",
    ],
    tempDir,
  );
  assert.equal(dryPreview.mode, "dry-run");
  assert.equal(dryPreview.dnId, "DN-0001");

  const created = await runScaffoldDesignNote(
    [
      "node",
      "scaffold-design-note.mjs",
      "--confirm",
      "--dir",
      "docs/design-notes",
      "--slug",
      "event-outbox",
      "--title",
      "Transactional Event Outbox",
      "--summary",
      "Persists domain events atomically in PostgreSQL before Kafka relay.",
    ],
    tempDir,
  );
  assert.equal(created.mode, "created");
  const indexText = await fs.readFile(
    path.join(tempDir, "docs/design-notes/DN-0000-index.md"),
    "utf8",
  );
  assert.match(indexText, /DN-0001-event-outbox\.md/);
}
