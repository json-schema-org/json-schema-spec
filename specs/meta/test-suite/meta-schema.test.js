import { describe, expect, test } from "vitest";
import fs from "node:fs/promises";
import path from "node:path";


for (const entry of await fs.readdir(`${import.meta.dirname}/tests`, { withFileTypes: true })) {
  if (entry.isDirectory() || path.extname(entry.name) !== ".json") {
    continue;
  }

  const suiteJson = await fs.readFile(`${entry.parentPath}/${entry.name}`, "utf8");
  const suite = JSON.parse(suiteJson);

  describe(suite.description, () => {
    for (const testCase of suite.tests) {
      test(testCase.description, async () => {
        if (testCase.valid) {
          await expect(testCase.schema).to.matchJsonSchema("specs/meta/meta.schema.json");
        } else {
          await expect(testCase.schema).to.not.matchJsonSchema("specs/meta/meta.schema.json");
        }
      });
    }
  });
}

describe("meta-schema self-validation", () => {
  test("meta.schema.json validates against itself", async () => {
    const metaSchemaJson = await fs.readFile(path.resolve(import.meta.dirname, "../meta.schema.json"), "utf8");
    const metaSchema = JSON.parse(metaSchemaJson);
    await expect(metaSchema).to.matchJsonSchema("specs/meta/meta.schema.json");
  });
});
