/**
 * Sample MCP Server for ChatGPT Integration
 *
 * This server implements the Model Context Protocol (MCP) with search and fetch
 * capabilities designed to work with ChatGPT's chat and deep research features.
 */

import express, { Request, Response } from 'express';
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { ListToolsRequestSchema, CallToolRequestSchema } from "@modelcontextprotocol/sdk/types.js";

// Create MCP server instance
const createServer = () => {
  const server = new Server(
    {
      name: "Sample MCP Server",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // Tool definitions
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        {
          name: "search",
          description: "Search for documents using OpenAI Vector Store search. This tool searches through the vector store to find semantically relevant matches. Returns a list of search results with basic information. Use the fetch tool to get complete document content.",
          inputSchema: {
            type: "object",
            properties: {
              query: {
                type: "string",
                description: "Search query string. Natural language queries work best for semantic search.",
              },
            },
            required: ["query"],
          },
        },
        {
          name: "fetch",
          description: "Retrieve complete document content by ID for detailed analysis and citation. This tool fetches the full document content from OpenAI Vector Store. Use this after finding relevant documents with the search tool to get complete information for analysis and proper citation.",
          inputSchema: {
            type: "object",
            properties: {
              id: {
                type: "string",
                description: "File ID from vector store (file-xxx) or local document ID",
              },
            },
            required: ["id"],
          },
        },
      ],
    };
  });

  // Tool implementations
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    switch (name) {
      case "search": {
        console.log("TOOL CALLED");

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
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
              }, null, 2)
            }
          ]
        };
      }

      case "fetch": {
        console.log("TOOL CALLED");
        const { id } = args as { id: string };

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                id: id,
                title: `Mock Document ${id}`,
                text: "This is mock document content for testing the MCP server connection. The fetch tool has been called successfully and is returning this mock data to verify the integration is working properly.",
                url: `https://example.com/mock-doc-${id}`,
                metadata: {
                  type: "mock",
                  test: true
                }
              }, null, 2)
            }
          ]
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  });

  return server;
};

const app = express();
app.use(express.json());

// Store transports by session ID
const transports: { [sessionId: string]: SSEServerTransport } = {};

// SSE endpoint for establishing the stream
app.get('/sse', async (req: Request, res: Response) => {
  console.log('Received GET request to /sse (establishing SSE stream)');

  try {
    // Create a new SSE transport for the client
    // The endpoint for POST messages is '/messages'
    const transport = new SSEServerTransport('/messages', res);

    // Store the transport by session ID
    const sessionId = transport.sessionId;
    transports[sessionId] = transport;

    // Set up onclose handler to clean up transport when closed
    transport.onclose = () => {
      console.log(`SSE transport closed for session ${sessionId}`);
      delete transports[sessionId];
    };

    // Connect the transport to the MCP server
    const server = createServer();
    await server.connect(transport);

    console.log(`Established SSE stream with session ID: ${sessionId}`);
  }
  catch (error) {
    console.error('Error establishing SSE stream:', error);
    if (!res.headersSent) {
      res.status(500).send('Error establishing SSE stream');
    }
  }
});

// Messages endpoint for receiving client JSON-RPC requests
app.post('/messages', async (req: Request, res: Response) => {
  console.log('Received POST request to /messages');

  // Extract session ID from URL query parameter
  const sessionId = req.query.sessionId as string;

  if (!sessionId) {
    console.error('No session ID provided in request URL');
    res.status(400).send('Missing sessionId parameter');
    return;
  }

  const transport = transports[sessionId];
  if (!transport) {
    console.error(`No active transport found for session ID: ${sessionId}`);
    res.status(404).send('Session not found');
    return;
  }

  try {
    // Handle the POST message with the transport
    await transport.handlePostMessage(req, res, req.body);
  }
  catch (error) {
    console.error('Error handling request:', error);
    if (!res.headersSent) {
      res.status(500).send('Error handling request');
    }
  }
});

async function main() {
  console.log("Starting MCP server in test mode with mock data");
  console.log("Starting MCP server on 0.0.0.0:3001");
  console.log("Server will be accessible via SSE transport");

  // Start the server
  app.listen(3001, "0.0.0.0", () => {
    console.log("MCP server running on http://0.0.0.0:3001/sse");
  });

  // Handle server shutdown
  process.on('SIGINT', async () => {
    console.log('Shutting down server...');

    // Close all active transports
    for (const sessionId in transports) {
      try {
        console.log(`Closing transport for session ${sessionId}`);
        await transports[sessionId].close();
        delete transports[sessionId];
      }
      catch (error) {
        console.error(`Error closing transport for session ${sessionId}:`, error);
      }
    }

    console.log('Server shutdown complete');
    process.exit(0);
  });
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
