import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

export async function resolveTextFlagOrFile(options: {
  readonly label: string;
  readonly inlineValue?: string;
  readonly filePath?: string;
}): Promise<string> {
  const { label, inlineValue, filePath } = options;
  if (filePath && filePath.trim().length > 0) {
    return (await fs.readFile(path.resolve(filePath), "utf8")).trim();
  }
  if (inlineValue && inlineValue.trim().length > 0) {
    return inlineValue.trim();
  }
  throw new Error(
    `Missing required ${label}: pass --${label}-file <utf8-path> (preferred for Markdown/backticks) or --${label} <text>.`,
  );
}

export async function withTemporaryUtf8File<Result>(
  fileName: string,
  utf8Content: string,
  operation: (stagedFilePath: string) => Promise<Result>,
): Promise<Result> {
  const safeFileName = path.basename(fileName);
  const temporaryDirectory = await fs.mkdtemp(
    path.join(os.tmpdir(), "specyard-payload-"),
  );
  const stagedFilePath = path.join(temporaryDirectory, safeFileName);
  try {
    await fs.writeFile(stagedFilePath, utf8Content, "utf8");
    return await operation(stagedFilePath);
  } finally {
    await fs.rm(temporaryDirectory, { recursive: true, force: true });
  }
}
