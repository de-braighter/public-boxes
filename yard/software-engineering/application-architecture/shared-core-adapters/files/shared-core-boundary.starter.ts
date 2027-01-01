export interface CatalogRuleSummary {
  readonly repositoryId: string;
  readonly activeRuleIds: readonly string[];
}

export function computeActiveRepositoryRules(options: {
  readonly repositoryId: string;
  readonly adoptedCoordinates: readonly string[];
}): CatalogRuleSummary {
  const activeRuleIds = options.adoptedCoordinates
    .map((coordinate) => coordinate.split("@")[0] ?? "")
    .filter((identifier) => identifier.length > 0)
    .sort((left, right) => left.localeCompare(right));
  return {
    repositoryId: options.repositoryId,
    activeRuleIds,
  };
}

export function renderMcpTextResponse(summary: CatalogRuleSummary): {
  readonly content: readonly { readonly type: "text"; readonly text: string }[];
} {
  return {
    content: [{ type: "text", text: JSON.stringify(summary, null, 2) }],
  };
}
