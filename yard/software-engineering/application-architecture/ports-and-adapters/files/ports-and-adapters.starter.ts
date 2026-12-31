// Standalone TypeScript Hexagonal Building Blocks (arch-ports-and-adapters)
// Zero external runtime dependencies; copy and tailor into domain/, port/, and adapter/.

export type SortDirection = "ASC" | "DESC";

export interface SearchRequest {
  readonly pageNumber?: number;
  readonly pageSize?: number;
  readonly sortBy?: string;
  readonly sortDirection?: SortDirection;
  readonly parameters?: Readonly<Record<string, unknown>>;
}

export interface SearchResponse<EntityType> {
  readonly pageNumber: number;
  readonly pageSize: number;
  readonly totalCount: number;
  readonly sortBy?: string;
  readonly sortDirection?: SortDirection;
  readonly data: readonly EntityType[];
}

export function replaceSearchResponseData<SourceType, TargetType>(
  sourceResponse: SearchResponse<SourceType>,
  mappedData: readonly TargetType[],
): SearchResponse<TargetType> {
  return {
    pageNumber: sourceResponse.pageNumber,
    pageSize: sourceResponse.pageSize,
    totalCount: sourceResponse.totalCount,
    sortBy: sourceResponse.sortBy,
    sortDirection: sourceResponse.sortDirection,
    data: mappedData,
  };
}

// --- Single-Operation In-Ports (port/in/*UseCase) ---

export interface CreateUseCase<EntityType> {
  create(entity: EntityType): Promise<EntityType>;
}
export interface CreateAllUseCase<EntityType> {
  createAll(entities: readonly EntityType[]): Promise<readonly EntityType[]>;
}
export interface ReadUseCase<EntityType, IdentifierType> {
  read(entityId: IdentifierType): Promise<EntityType>;
}
export interface UpdateUseCase<EntityType> {
  update(entity: EntityType): Promise<EntityType>;
}
export interface UpdateAllUseCase<EntityType> {
  updateAll(entities: readonly EntityType[]): Promise<readonly EntityType[]>;
}
export interface DeleteUseCase<IdentifierType> {
  delete(entityId: IdentifierType): Promise<void>;
}
export interface DeleteAllUseCase<IdentifierType> {
  deleteAll(entityIds: readonly IdentifierType[]): Promise<void>;
}
export interface SearchUseCase<EntityType> {
  search(request: SearchRequest): Promise<SearchResponse<EntityType>>;
}
export interface ApplyUseCase<CommandType> {
  apply(command: CommandType): Promise<void>;
}

// --- Single-Operation Out-Ports (port/out/*OutPort) ---

export interface CreateOutPort<EntityType> {
  create(entity: EntityType): Promise<EntityType>;
}
export interface CreateAllOutPort<EntityType> {
  createAll(entities: readonly EntityType[]): Promise<readonly EntityType[]>;
}
export interface ReadOutPort<EntityType, IdentifierType> {
  read(entityId: IdentifierType): Promise<EntityType | undefined>;
}
export interface UpdateOutPort<EntityType> {
  update(entity: EntityType): Promise<EntityType>;
}
export interface UpdateAllOutPort<EntityType> {
  updateAll(entities: readonly EntityType[]): Promise<readonly EntityType[]>;
}
export interface DeleteOutPort<IdentifierType> {
  delete(entityId: IdentifierType): Promise<void>;
}
export interface DeleteAllOutPort<IdentifierType> {
  deleteAll(entityIds: readonly IdentifierType[]): Promise<void>;
}
export interface SearchOutPort<EntityType> {
  search(request: SearchRequest): Promise<SearchResponse<EntityType>>;
}
export interface ApplyOutPort<CommandType> {
  apply(command: CommandType): Promise<void>;
}
export interface MessageSendOutPort<PayloadType = unknown> {
  send(message: {
    readonly topicName: string;
    readonly messageId: string;
    readonly payload: PayloadType;
  }): Promise<void>;
}

// --- Directional Mappers (Left = Domain, Right = Infrastructure) ---

export interface Mapper<InputModel, OutputModel> {
  map(input: InputModel): OutputModel;
  mapAll?(inputs: readonly InputModel[]): readonly OutputModel[];
}

export interface BiDirectionalMapper<LeftModel, RightModel> {
  toRight(domainModel: LeftModel): RightModel;
  toLeft(infraModel: RightModel): LeftModel;
  toRights(domainModels: readonly LeftModel[]): readonly RightModel[];
  toLefts(infraModels: readonly RightModel[]): readonly LeftModel[];
}

export function createBiDirectionalMapper<LeftModel, RightModel>(pair: {
  readonly toRight: (domainModel: LeftModel) => RightModel;
  readonly toLeft: (infraModel: RightModel) => LeftModel;
}): BiDirectionalMapper<LeftModel, RightModel> {
  return {
    toRight: pair.toRight,
    toLeft: pair.toLeft,
    toRights: (domainModels) => (domainModels ?? []).map(pair.toRight),
    toLefts: (infraModels) => (infraModels ?? []).map(pair.toLeft),
  };
}

export function createNoOpBiDirectionalMapper<ModelType>(): BiDirectionalMapper<
  ModelType,
  ModelType
> {
  return createBiDirectionalMapper({
    toRight: (model) => model,
    toLeft: (model) => model,
  });
}

// --- Transport-Agnostic Semantic Domain Errors ---

export interface ValidationFieldError {
  readonly entity: string;
  readonly property: string;
  readonly message: string;
  readonly invalidValue?: unknown;
}

export class DomainRuntimeError extends Error {
  readonly errorCode: string;
  constructor(errorCode: string, message: string) {
    super(message);
    this.name = new.target.name;
    this.errorCode = errorCode;
  }
}

export class ResourceNotFoundError extends DomainRuntimeError {
  static of(resourceId: unknown): ResourceNotFoundError {
    return new ResourceNotFoundError(
      "resource.not.found",
      `Resource with id '${String(resourceId)}' not found.`,
    );
  }
}

export class DomainValidationError extends DomainRuntimeError {
  readonly errors: readonly ValidationFieldError[];
  constructor(errors: readonly ValidationFieldError[]) {
    super("validation.failed", "Domain validation failed.");
    this.errors = errors;
  }
  static of(errors: readonly ValidationFieldError[]): DomainValidationError {
    return new DomainValidationError(errors);
  }
}

export class UnsupportedPortOperationError extends DomainRuntimeError {
  static of(operationName: string): UnsupportedPortOperationError {
    return new UnsupportedPortOperationError(
      "unsupported.operation",
      `Operation '${operationName}' is not supported.`,
    );
  }
}

// --- Reference Domain Service Builders (Optional -> Entity Read Bridge) ---

export function bindReadDomainService<EntityType, IdentifierType>(
  readOutPort: ReadOutPort<EntityType, IdentifierType>,
): ReadUseCase<EntityType, IdentifierType> {
  return {
    async read(entityId: IdentifierType): Promise<EntityType> {
      const foundEntity = await readOutPort.read(entityId);
      if (foundEntity === undefined) {
        throw ResourceNotFoundError.of(entityId);
      }
      return foundEntity;
    },
  };
}
