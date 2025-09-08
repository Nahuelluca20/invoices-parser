# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Invoice Parser

This project aims to analyze PDFs such as invoices from **monotributo**, electricity, water, gas, and other services.  
It extracts the relevant information, stores it, and allows users to perform semantic searches in addition to viewing the structured invoice data.

## Development Commands

- `bun run dev` - Start development server with Wrangler
- `bun run deploy` - Deploy to Cloudflare Workers (minified)
- `bun run lint` - Run Biome linter
- `bun run lint:fix` - Run Biome linter with auto-fix
- `bun run check` - Run Biome checker
- `bun run format` - Format code with Biome (auto-write)

### Database Commands

- `bun run db:generate` - Generate Drizzle migrations
- `bun run db:migrate` - Apply migrations to local D1 database
- `bun run db:migrate:prod` - Apply migrations to production D1 database
- `bun run db:studio` - Open Drizzle Studio for database management
- `bun run cf-typegen` - Generate Cloudflare Workers types for proper TypeScript integration

## Architecture

### Tech Stack
- **Backend**: Hono.js on Cloudflare Workers
- **Database**: Cloudflare D1 (SQLite) with Drizzle ORM
- **Vector Database**: Cloudflare Vectorize (planned)
- **PDF Processing**: Langchain.js (planned)
- **Authentication**: Clerk Auth
- **Linting/Formatting**: Biome

### Code Structure
- `src/index.ts` - Main Hono app entry point with D1 database binding and route registration
- `src/db/schemas/` - Drizzle database schemas (users, invoices, categories, subcategories, expense types)
- `src/db/connection.ts` - Database connection utility
- `src/db/queries/` - Database query functions organized by entity
- `src/routes/` - API route handlers (webhooks, invoices, seed)
- `src/types/` - TypeScript type definitions (webhooks, invoices)
- `src/utils/` - Utility functions (AI categorization, invoice helpers)
- `drizzle.config.ts` - Drizzle configuration for D1 database
- `wrangler.jsonc` - Cloudflare Workers configuration

### Database Schema
The project uses a relational schema with:
- **Users**: Clerk authentication integration (`user` table)
- **Categories System**: Hierarchical structure with `categories` → `subcategories` → `expense_types` for invoice classification
- **Invoices**: Comprehensive `invoice` table with AI-extracted issuer/recipient information, metadata, and foreign key relationships to the categories system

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

## Development Requirements

### Database Development

The project uses a relational schema with three main entity groups:
- **Users**: Clerk authentication integration with user profiles
- **Categories System**: Hierarchical categories → subcategories → expense types for invoice classification
- **Invoices**: Comprehensive invoice data with AI-extracted issuer/recipient information, metadata, and automatic categorization

Key database operations:
- Schema changes: Always run `bun run db:generate` after modifying schemas in `src/db/schemas/`
- Seeding: Database can be seeded via the `/seed` endpoint to populate categories and expense types

### API Structure

- `/webhooks` - Clerk user management webhooks with Svix validation
- `/invoices` - Invoice CRUD operations and PDF processing
- `/seed` - Database seeding endpoint
- `/ai-categories` - AI categorization prompt generation

### Cloudflare Workers Configuration

The app runs on Cloudflare Workers with:
- D1 database binding as `DB`  
- Environment variables: `CLERK_WEBHOOK_SECRET`, `ANTHROPIC_API_KEY`
- Node.js compatibility enabled for Langchain.js integration

# important-instruction-reminders
Do what has been asked; nothing more, nothing less.
NEVER create files unless they're absolutely necessary for achieving your goal.
ALWAYS prefer editing an existing file to creating a new one.
NEVER proactively create documentation files (*.md) or README files. Only create documentation files if explicitly requested by the User.
