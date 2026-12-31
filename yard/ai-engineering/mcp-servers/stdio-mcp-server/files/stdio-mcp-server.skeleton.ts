import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const READ_ONLY_ADVISOR_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  openWorldHint: false,
} as const;

export async function startAdvisorMcpServer(serviceName: string): Promise<void> {
  const server = new McpServer({
    name: serviceName,
    version: "1.0.0",
  });

  server.tool(
    "list_index",
    "Return a compact progressive-disclosure index of available domain items.",
    {
      filter_tag: z
        .string()
        .optional()
        .describe("Optional lowercase kebab-case tag filter"),
    },
    READ_ONLY_ADVISOR_ANNOTATIONS,
    async ({ filter_tag }) => {
      const payload = { service: serviceName, filter: filter_tag ?? null, items: [] };
      return {
        content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      };
    },
  );

  const transport = new StdioServerTransport();
  await server.connect(transport);
  process.stderr.write(`[${serviceName}] Ready over stdio.\n`);
}
