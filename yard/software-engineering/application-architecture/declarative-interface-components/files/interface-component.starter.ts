// Standalone TypeScript Declarative Interface Component Engine (icomponent)
// Zero external dependencies; pairs natively with arch-ports-and-adapters.

export interface MethodMetadata {
  readonly contractName: string;
  readonly methodName: string;
  readonly handlerName?: string;
  readonly attributes: Readonly<Record<string, unknown>>;
}

export interface ContractMetadata {
  readonly contractName: string;
  readonly contractHandlerName?: string;
  readonly attributes: Readonly<Record<string, unknown>>;
  readonly methods: readonly MethodMetadata[];
}

export interface MethodHandler {
  handle(
    argumentsList: readonly unknown[],
    methodMetadata: MethodMetadata,
  ): unknown;
}

export type MethodHandlerResolver = (
  methodMetadata: MethodMetadata,
  contractMetadata: ContractMetadata,
) => MethodHandler | undefined;

export type ContractMetadataValidator = (
  contractMetadata: ContractMetadata,
) => void;

export class ContractMetadataValidationError extends Error {
  constructor(contractName: string, reason: string) {
    super(`Invalid interface component "${contractName}": ${reason}`);
    this.name = "ContractMetadataValidationError";
  }
}

export class UnsupportedComponentMethodError extends Error {
  constructor(contractName: string, methodName: string) {
    super(`Operation "${contractName}.${methodName}" is not configured or supported.`);
    this.name = "UnsupportedComponentMethodError";
  }
}

export const unsupportedMethodHandler: MethodHandler = {
  handle(_argumentsList, methodMetadata): never {
    throw new UnsupportedComponentMethodError(
      methodMetadata.contractName,
      methodMetadata.methodName,
    );
  },
};

export interface InterfaceComponentDefinition<ContractType extends object> {
  readonly contractName: string;
  readonly methodNames: readonly (keyof ContractType & string)[];
  readonly contractHandlerName?: string;
  readonly methodHandlersByName?: Readonly<Record<string, string>>;
  readonly attributes?: Readonly<Record<string, unknown>>;
  readonly defaultImplementations?: Partial<ContractType>;
}

export interface InterfaceComponentRuntimeOptions {
  readonly handlersByName: Readonly<Record<string, MethodHandler>>;
  readonly customResolvers?: readonly MethodHandlerResolver[];
  readonly defaultHandler?: MethodHandler;
  readonly validators?: readonly ContractMetadataValidator[];
}

function buildContractMetadata<ContractType extends object>(
  definition: InterfaceComponentDefinition<ContractType>,
): ContractMetadata {
  const sharedAttributes = definition.attributes ?? {};
  const methods: MethodMetadata[] = definition.methodNames.map((methodName) => ({
    contractName: definition.contractName,
    methodName,
    handlerName:
      definition.methodHandlersByName?.[methodName] ??
      definition.contractHandlerName,
    attributes: sharedAttributes,
  }));
  return {
    contractName: definition.contractName,
    contractHandlerName: definition.contractHandlerName,
    attributes: sharedAttributes,
    methods,
  };
}

function resolveMethodHandlerMap(
  contractMetadata: ContractMetadata,
  runtime: InterfaceComponentRuntimeOptions,
): ReadonlyMap<string, MethodHandler> {
  const annotationResolver: MethodHandlerResolver = (methodMeta) =>
    methodMeta.handlerName
      ? runtime.handlersByName[methodMeta.handlerName]
      : undefined;
  const fallbackResolver: MethodHandlerResolver = () => runtime.defaultHandler;
  const orderedResolvers: readonly MethodHandlerResolver[] = [
    annotationResolver,
    ...(runtime.customResolvers ?? []),
    fallbackResolver,
  ];

  const handlerByMethod = new Map<string, MethodHandler>();
  for (const methodMeta of contractMetadata.methods) {
    const resolved = orderedResolvers
      .map((resolver) => resolver(methodMeta, contractMetadata))
      .find((candidate): candidate is MethodHandler => candidate !== undefined);
    if (!resolved) {
      throw new ContractMetadataValidationError(
        contractMetadata.contractName,
        `No MethodHandler resolved for method "${methodMeta.methodName}".`,
      );
    }
    handlerByMethod.set(methodMeta.methodName, resolved);
  }
  return handlerByMethod;
}

export function createInterfaceComponent<ContractType extends object>(
  definition: InterfaceComponentDefinition<ContractType>,
  runtime: InterfaceComponentRuntimeOptions,
): ContractType {
  if (definition.methodNames.length === 0) {
    throw new ContractMetadataValidationError(
      definition.contractName,
      "Contract must declare at least one operation method.",
    );
  }
  const contractMetadata = buildContractMetadata(definition);
  for (const validator of runtime.validators ?? []) {
    validator(contractMetadata);
  }
  const handlerByMethod = resolveMethodHandlerMap(contractMetadata, runtime);
  const metadataByMethod = new Map(
    contractMetadata.methods.map((entry) => [entry.methodName, entry]),
  );
  const defaults = (definition.defaultImplementations ?? {}) as Record<
    string,
    (...parameters: unknown[]) => unknown
  >;

  return new Proxy({} as ContractType, {
    get(_target, propertyKey, receiver) {
      if (propertyKey === Symbol.toStringTag) return "InterfaceComponent";
      if (propertyKey === "toString") {
        return () => `InterfaceComponent(${definition.contractName})`;
      }
      if (propertyKey === "then") return undefined;
      if (typeof propertyKey !== "string") return undefined;

      const defaultImplementation = defaults[propertyKey];
      if (typeof defaultImplementation === "function") {
        return (...callArgs: unknown[]) =>
          defaultImplementation.apply(receiver, callArgs);
      }

      const handler = handlerByMethod.get(propertyKey);
      const methodMetadata = metadataByMethod.get(propertyKey);
      if (!handler || !methodMetadata) return undefined;
      return (...callArgs: unknown[]) =>
        handler.handle(callArgs, methodMetadata);
    },
  });
}

// --- Pre-Built Hexagonal Convenience Components (Zero Pass-Through Classes) ---

export function createDelegationServiceComponent<
  ContractType extends object,
  TargetPortType extends Record<string, (...args: never[]) => unknown>,
>(options: {
  readonly contractName: string;
  readonly operationName: keyof ContractType & keyof TargetPortType & string;
  readonly targetOutPort: TargetPortType;
}): ContractType {
  return createInterfaceComponent<ContractType>(
    {
      contractName: options.contractName,
      methodNames: [options.operationName],
      contractHandlerName: "delegateOutPort",
    },
    {
      handlersByName: {
        delegateOutPort: {
          handle(argumentsList) {
            const targetMethod = options.targetOutPort[options.operationName] as (
              ...parameters: unknown[]
            ) => unknown;
            return targetMethod.apply(options.targetOutPort, [...argumentsList]);
          },
        },
      },
    },
  );
}

export function createMappedCreateAdapterComponent<DomainModel, InfraRecord>(options: {
  readonly contractName: string;
  readonly mapper: {
    readonly toRight: (domainModel: DomainModel) => InfraRecord;
    readonly toLeft: (infraRecord: InfraRecord) => DomainModel;
  };
  readonly saveRecord: (record: InfraRecord) => Promise<InfraRecord>;
}): { create(domainModel: DomainModel): Promise<DomainModel> } {
  return createInterfaceComponent<{
    create(domainModel: DomainModel): Promise<DomainModel>;
  }>(
    {
      contractName: options.contractName,
      methodNames: ["create"],
      contractHandlerName: "mappedCreate",
    },
    {
      handlersByName: {
        mappedCreate: {
          async handle(argumentsList) {
            const domainInput = argumentsList[0] as DomainModel;
            const infraInput = options.mapper.toRight(domainInput);
            const savedInfra = await options.saveRecord(infraInput);
            return options.mapper.toLeft(savedInfra);
          },
        },
      },
    },
  );
}
