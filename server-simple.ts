
import { FastMCP } from "fastmcp";
import { z } from "zod";

const server = new FastMCP({
  name: "Sample MCP Server",
  version: "1.0.0",
});

server.addTool({
  name: "search",
  description: "Search for documents using OpenAI Vector Store search. This tool searches through the vector store to find semantically relevant matches. Returns a list of search results with basic information. Use the fetch tool to get complete document content.",
  parameters: z.object({
    query: z.string().describe("Search query string. Natural language queries work best for semantic search."),
  }),
  execute: async (args) => {
    console.log("TOOL CALLED");

    return JSON.stringify({
      results: [
        {
          id: "mock-file-123",
          title: "Mock Document 1",
          text: "This is a mock search result for testing purposes...",
          url: "https://example.com/mock-doc-1"
        },
        {
          id: "mock-file-456",
          title: "Mock Document 2",
          text: "Another mock search result to test the connection...",
          url: "https://example.com/mock-doc-2"
        }
      ]
    }, null, 2);
  },
});


server.addTool({
  name: "fetch",
  description: "Retrieve complete document content by ID for detailed analysis and citation. This tool fetches the full document content from OpenAI Vector Store. Use this after finding relevant documents with the search tool to get complete information for analysis and proper citation.",
  parameters: z.object({
    id: z.string().describe("File ID from vector store (file-xxx) or local document ID"),
  }),
  execute: async (args) => {
    console.log("TOOL CALLED");

    return JSON.stringify({
      id: args.id,
      title: `Mock Document ${args.id}`,
      text: "This is mock document content for testing the MCP server connection. The fetch tool has been called successfully and is returning this mock data to verify the integration is working properly.",
      url: `https://example.com/mock-doc-${args.id}`,
      metadata: {
        type: "mock",
        test: true
      }
    }, null, 2);
  },
});

// Start the server
console.log("Starting MCP server in test mode with mock data");
console.log("Starting MCP server on 0.0.0.0:3003");
console.log("Server will be accessible via SSE transport");

server.start({
  transportType: "httpStream",
  httpStream: {
    port: 3003,
    host: "0.0.0.0",
    endpoint: "/sse"
  }
}).then(() => {
  console.log("MCP server running on http://0.0.0.0:3003/sse");
}).catch(console.error);
