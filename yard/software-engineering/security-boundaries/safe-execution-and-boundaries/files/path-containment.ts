import path from "node:path";

export function resolveContainedPath(
  rootDirectory: string,
  candidateRelativePath: string,
): string {
  if (candidateRelativePath.includes("\0")) {
    throw new Error(
      `Path "${candidateRelativePath}" contains a prohibited NUL byte.`,
    );
  }
  const resolvedRoot = path.resolve(rootDirectory);
  const resolvedCandidate = path.resolve(resolvedRoot, candidateRelativePath);
  const relativeTrail = path.relative(resolvedRoot, resolvedCandidate);

  if (relativeTrail.startsWith("..") || path.isAbsolute(relativeTrail)) {
    throw new Error(
      `Path "${candidateRelativePath}" escapes boundary "${rootDirectory}".`,
    );
  }
  return resolvedCandidate;
}

export function isPathContainedInRoot(
  rootDirectory: string,
  candidateRelativePath: string,
): boolean {
  try {
    resolveContainedPath(rootDirectory, candidateRelativePath);
    return true;
  } catch {
    return false;
  }
}
