#!/bin/bash

echo "Setting up TypeScript MCP Server..."

# Install dependencies
echo "Installing dependencies..."
npm install

# Build the project
echo "Building TypeScript project..."
npm run build

echo "Setup complete!"
echo ""
echo "To run the server:"
echo "  npm run dev    # Run with tsx (development)"
echo "  npm start      # Run compiled JS (production)"
echo ""
echo "The server uses stdio transport for MCP communication."