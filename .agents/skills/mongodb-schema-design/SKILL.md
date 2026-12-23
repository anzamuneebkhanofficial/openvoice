---
name: mongodb-schema-design
description: Design MongoDB document schemas using embedding vs referencing trade-offs, indexes, and data modeling patterns from MongoDB engineering guidelines.
metadata:
  author: MongoDB
  version: "1.0.0"
---

# MongoDB Schema Design

## When to Use
Activate this skill when:
- Designing a new MongoDB collection or data model
- Deciding whether to embed documents or reference other collections
- Reviewing an existing schema for scalability or performance problems
- Planning indexes for a MongoDB collection
- Migrating a relational schema to MongoDB documents

---

## Core Principles

### Think in Documents, Not Tables
- MongoDB is document-oriented; model data the way your application uses it
- Optimize schema for the **access patterns** your queries require, not for normalization
- One collection per entity type is a starting point — not a rule
- Denormalization is intentional and often correct in MongoDB

### The Three Schema Design Anti-Patterns
1. **Massive arrays** — unbounded arrays embedded in a document (causes document growth, 16MB limit)
2. **Unnecessary normalization** — referencing everywhere like a relational DB (kills read performance)
3. **Generic schemas** — catch-all flexible schemas that make querying impossible

---

## Embedding vs. Referencing

### Embed when:
- The embedded data is **always** read with the parent (`Order` + `OrderItems`)
- The relationship is one-to-few (< ~100 sub-documents)
- The embedded data is not shared between multiple parents
- Atomic update of parent + child is required
- You need to query the child fields alongside the parent

### Reference when:
- The related entity is **large** or **frequently updated independently**
- The relationship is one-to-many or many-to-many (users ↔ groups)
- The referenced document is shared across many parents (e.g. a `Product` referenced by many `Orders`)
- You rarely read parent and child together
- The child grows unboundedly over time

### Hybrid Patterns
- **Extended reference pattern:** Embed a subset of frequently-read fields from the referenced document alongside the reference `_id`
  ```json
  {
    "_id": "order_123",
    "product": {
      "_id": "prod_456",
      "name": "Widget",
      "sku": "W-001"
    }
  }
  ```
- **Subset pattern:** Store a small, frequently-accessed subset of an array inline and keep the full array in a separate collection
- **Bucket pattern:** Group time-series or event data into buckets (e.g., one document per hour of IoT readings) to control document count and enable efficient range queries

---

## Relationships

### One-to-One
- Almost always embed unless the sub-document is very large or rarely accessed

### One-to-Few (< ~100)
- Embed as an array in the parent document
- Example: Blog post with comments (if comments are few and always read with post)

### One-to-Many (hundreds to thousands)
- Use the **Extended Reference pattern** or store child IDs in an array on the parent
- Or store the parent's `_id` on each child (like a foreign key)
- Avoid embedding — documents approaching 16MB will error

### One-to-Squillions (unbounded)
- Always store the parent reference on the child side
- Never embed an unbounded array
- Example: Log entries referencing a `Server` document

### Many-to-Many
- Use an array of references on both sides, or a join collection
- For large datasets, prefer referencing + application-side joins or `$lookup` aggregation

---

## Indexes

### Always Index
- Fields used in query filters (`find({ status: "active" })`)
- Fields used in sort operations
- Fields used in `$lookup` join conditions
- The `_id` field is indexed automatically

### Index Types
| Type | Use Case |
|---|---|
| Single field | Simple equality or range queries |
| Compound | Queries filtering/sorting on multiple fields |
| Multikey | Queries on array fields |
| Text | Full-text search within string fields |
| 2dsphere | Geospatial queries (GeoJSON data) |
| Hashed | Shard key for even distribution |
| Partial | Index only documents matching a filter condition |
| TTL | Automatically expire documents after a time |
| Wildcard | Flexible schemas with arbitrary field names |

### Compound Index Rules (ESR Rule)
Order fields in a compound index as: **Equality → Sort → Range**
```
{ status: 1, createdAt: 1, age: 1 }
// Query: find({ status: "active" }).sort({ createdAt: -1 }).where(age > 18)
```

### Index Anti-Patterns
- Over-indexing: every index slows down writes; only index what queries need
- Low-cardinality indexes on boolean fields alone (rarely selective)
- Unused indexes: run `db.collection.aggregate([{$indexStats:{}}])` to find them
- Indexes without partial filters when most documents share a common value

---

## Schema Versioning
- Add a `schemaVersion` field to documents when the schema may evolve
- Write migration scripts to upgrade documents incrementally
- Use lazy migration (upgrade on read) for large collections to avoid bulk migration downtime

---

## Data Types Best Practices
- Use `Date` objects, not strings, for timestamps (enables TTL indexes and range queries)
- Use `ObjectId` for `_id` unless you have a natural unique key
- Use `Decimal128` for monetary values (not `double` — floating point precision errors)
- Use `Int32`/`Int64` explicitly when precision matters
- Avoid storing binary data inline for large files; use GridFS or object storage + a URL reference

---

## Collection Design Checklist
- [ ] Identified all access patterns (reads and writes) before designing schema
- [ ] Embedding decisions based on access patterns, not habit
- [ ] No unbounded arrays embedded in documents
- [ ] Indexes planned for all query filters and sorts
- [ ] Schema versioning field added (`schemaVersion`)
- [ ] Monetary values use `Decimal128`, not `double`
- [ ] Timestamps stored as BSON `Date`, not strings
- [ ] TTL index added for ephemeral data (sessions, tokens, caches)
- [ ] Cardinality of relationships evaluated for each reference
- [ ] Shard key chosen if the collection will exceed a single replica set's capacity

---

## Common Schema Patterns Reference

| Pattern | Problem It Solves |
|---|---|
| Attribute | Documents with many optional sparse fields |
| Extended Reference | Avoid expensive joins; cache commonly read fields |
| Subset | Large documents; cache top-N items inline |
| Computed | Expensive aggregations; pre-compute and cache |
| Bucket | Time-series / IoT; group events into time windows |
| Schema Versioning | Evolving schema without downtime |
| Tree structures | Hierarchical data (categories, org charts) |
| Polymorphic | Different subtypes in one collection |
