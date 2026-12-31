export interface W3cTraceContext {
  readonly traceId: string;
  readonly spanId: string;
}

const TRACEPARENT_REGEX =
  /^00-([0-9a-f]{32})-([0-9a-f]{16})-[0-9a-f]{2}$/i;

export function parseW3cTraceparent(
  headerValue: string | undefined,
): W3cTraceContext | undefined {
  if (!headerValue) {
    return undefined;
  }
  const match = TRACEPARENT_REGEX.exec(headerValue.trim());
  if (!match) {
    return undefined;
  }
  return {
    traceId: match[1]!.toLowerCase(),
    spanId: match[2]!.toLowerCase(),
  };
}

export function createStructuredJsonLogger(options: {
  readonly serviceName: string;
  readonly writeLine?: (jsonLine: string) => void;
}) {
  const sink =
    options.writeLine ?? ((line: string) => process.stderr.write(`${line}\n`));

  const emit = (
    level: "info" | "warn" | "error",
    eventName: string,
    attributes: Readonly<Record<string, unknown>> = {},
    traceContext?: W3cTraceContext,
  ): void => {
    const record = {
      timestamp: new Date().toISOString(),
      level,
      service: options.serviceName,
      event: eventName,
      ...(traceContext
        ? { trace_id: traceContext.traceId, span_id: traceContext.spanId }
        : {}),
      attributes,
    };
    sink(JSON.stringify(record));
  };

  return {
    info: (
      eventName: string,
      attributes?: Readonly<Record<string, unknown>>,
      trace?: W3cTraceContext,
    ) => emit("info", eventName, attributes, trace),
    warn: (
      eventName: string,
      attributes?: Readonly<Record<string, unknown>>,
      trace?: W3cTraceContext,
    ) => emit("warn", eventName, attributes, trace),
    error: (
      eventName: string,
      attributes?: Readonly<Record<string, unknown>>,
      trace?: W3cTraceContext,
    ) => emit("error", eventName, attributes, trace),
  };
}
