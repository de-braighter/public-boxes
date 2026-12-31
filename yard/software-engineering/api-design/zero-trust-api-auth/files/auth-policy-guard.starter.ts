export interface AuthenticatedPrincipal {
  readonly subjectId: string;
  readonly tenantId: string;
  readonly scopes: ReadonlySet<string>;
}

export class AuthorizationDeniedError extends Error {
  public readonly statusCode: 401 | 403;

  public constructor(statusCode: 401 | 403, message: string) {
    super(message);
    this.name = "AuthorizationDeniedError";
    this.statusCode = statusCode;
  }
}

export function assertPrincipalHasScope(
  principal: AuthenticatedPrincipal | undefined,
  requiredScope: string,
): AuthenticatedPrincipal {
  if (!principal) {
    throw new AuthorizationDeniedError(401, "Authentication required.");
  }
  if (!principal.scopes.has(requiredScope)) {
    throw new AuthorizationDeniedError(
      403,
      `Missing required authorization scope "${requiredScope}".`,
    );
  }
  return principal;
}

export function assertTenantObjectOwnership(options: {
  readonly principal: AuthenticatedPrincipal;
  readonly resourceTenantId: string;
  readonly resourceOwnerId?: string;
  readonly allowTenantWideRead?: boolean;
}): void {
  const {
    principal,
    resourceTenantId,
    resourceOwnerId,
    allowTenantWideRead = true,
  } = options;
  if (principal.tenantId !== resourceTenantId) {
    throw new AuthorizationDeniedError(
      403,
      "Cross-tenant resource access denied.",
    );
  }
  if (
    !allowTenantWideRead &&
    resourceOwnerId !== undefined &&
    principal.subjectId !== resourceOwnerId
  ) {
    throw new AuthorizationDeniedError(
      403,
      "Object-level ownership verification failed.",
    );
  }
}
