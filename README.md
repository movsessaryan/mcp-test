# TypeScript MCP Server

Sample MCP Server for ChatGPT Integration written in TypeScript with mock tools for testing.

## Setup

```bash
./setup.sh
```

Or manually:
```bash
npm install
npm run build
```

## Running

Development mode (with tsx):
```bash
npm run dev
```

Production mode (compiled):
```bash
npm start
```

## Tools

- `search`: Returns mock search results
- `fetch`: Returns mock document content

Both tools print "TOOL CALLED" to console when invoked.

The server runs on `http://0.0.0.0:3001/sse` with SSE transport, matching the Python version exactly.