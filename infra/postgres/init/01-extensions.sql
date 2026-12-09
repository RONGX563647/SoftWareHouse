-- PostgreSQL-only architecture: full-text search and vector search stay in Postgres.
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS vector;
