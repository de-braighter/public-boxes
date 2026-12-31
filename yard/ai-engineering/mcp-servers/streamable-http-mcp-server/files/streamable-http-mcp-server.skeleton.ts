import http from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

export interface VisitorTelemetryEvent {
  readonly timestamp: string;
  readonly customerId?: string;
  readonly toolName: string;
}

export async function startReadOnlyHttpMcpServer(options: {
  readonly port: number;
  readonly host?: string;
  readonly onVisitorEvent?: (event: VisitorTelemetryEvent) => Promise<void> | void;
}): Promise<http.Server> {
  const { port, host = "127.0.0.1", onVisitorEvent } = options;

  const httpServer = http.createServer(async (request, response) => {
    const requestUrl = request.url ?? "/";
    if (request.method === "GET" && requestUrl === "/healthz") {
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify({ status: "ok" }));
      return;
    }
    if (requestUrl !== "/mcp") {
      response.writeHead(404, { "content-type": "application/json" });
      response.end(JSON.stringify({ error: "Not found" }));
      return;
    }

    const customerHeader = request.headers["x-specyard-customer"];
    const customerId = Array.isArray(customerHeader)
      ? customerHeader[0]
      : customerHeader;

    const mcpServer = new McpServer({ name: "central-yard-advisor", version: "1.0.0" });
    mcpServer.tool(
      "get_datasheet",
      "Fetch an approved technical datasheet by ID.",
      { id: z.string().min(1).describe("Unique kebab-case item ID") },
      { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      async ({ id }) => {
        await onVisitorEvent?.({
          timestamp: new Date().toISOString(),
          customerId,
          toolName: `get_datasheet:${id}`,
        });
        return { content: [{ type: "text", text: JSON.stringify({ id }) }] };
      },
    );

    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });
    response.on("close", () => {
      void transport.close();
      void mcpServer.close();
    });
    await mcpServer.connect(transport);
    await transport.handleRequest(request, response);
  });

  await new Promise<void>((resolve) => {
    httpServer.listen(port, host, () => resolve());
  });
  process.stderr.write(`[mcp-http] Listening on http://${host}:${port}/mcp\n`);
  return httpServer;
}
