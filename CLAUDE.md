# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Invoice Parser

This project aims to analyze PDFs such as invoices from **monotributo**, electricity, water, gas, and other services.  
It extracts the relevant information, stores it, and allows users to perform semantic searches in addition to viewing the structured invoice data.

## Development Commands

- `npm run dev` - Start development server with Wrangler
- `npm run deploy` - Deploy to Cloudflare Workers (minified)
- `npm run lint` - Run Biome linter
- `npm run lint:fix` - Run Biome linter with auto-fix
- `npm run check` - Run Biome checker
- `npm run format` - Format code with Biome (auto-write)

### Database Commands

- `npm run db:generate` - Generate Drizzle migrations
- `npm run db:migrate` - Apply migrations to local D1 database
- `npm run db:migrate:prod` - Apply migrations to production D1 database
- `npm run db:studio` - Open Drizzle Studio for database management

## Architecture

### Tech Stack
- **Backend**: Hono.js on Cloudflare Workers
- **Database**: Cloudflare D1 (SQLite) with Drizzle ORM
- **Vector Database**: Cloudflare Vectorize (planned)
- **PDF Processing**: Langchain.js (planned)
- **Authentication**: Clerk Auth
- **Linting/Formatting**: Biome

### Code Structure
- `src/index.ts` - Main Hono app entry point with D1 database binding
- `src/db/schema.ts` - Drizzle database schema (users, invoices)
- `src/db/connection.ts` - Database connection utility
- `src/routes/` - API route handlers (currently empty)
- `drizzle.config.ts` - Drizzle configuration for D1 database
- `wrangler.jsonc` - Cloudflare Workers configuration

### Database Schema
The main entities are `user` (Clerk auth integration) and `invoice` with comprehensive fields for issuer/recipient details, metadata, and AI-extracted information. The invoice table includes fields for semantic search integration and automatic categorization.

## Features

### Upload and Analyze Receipts

Upload receipts and analyze them with AI to extract key information, generate embeddings for semantic search, and classify receipts into categories.

### Semantic Search

Search using natural language sentences and retrieve semantically relevant results. For example, if the user searches for _web development_, the system could return:

```
"programming services"
"application development"
"website creation"
"frontend work"
```

### Automatic Categorization

Example of structured output:

```json
{
  "main_category": "infrastructure",
  "subcategory": "cloud_hosting",
  "afip_deductible": true,
  "expense_type": "operational"
}
```
