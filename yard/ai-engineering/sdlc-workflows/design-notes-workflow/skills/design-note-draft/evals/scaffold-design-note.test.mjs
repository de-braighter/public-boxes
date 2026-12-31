import assert from "node:assert/strict";
import test from "node:test";
import { computeNextDesignNoteId } from "../scripts/scaffold-design-note.mjs";

test("computeNextDesignNoteId allocates DN-0001 on empty folder and increments highest DN-NNNN", () => {
  assert.equal(computeNextDesignNoteId([]), "DN-0001");
  assert.equal(
    computeNextDesignNoteId([
      "DN-0000-index.md",
      "DN-0001-design-notes-gate.md",
      "DN-0004-git-authority.md",
    ]),
    "DN-0005",
  );
});
