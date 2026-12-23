---
name: mongodb-query-optimizer
description: Optimize MongoDB queries using explain plans, aggregation pipeline best practices, and index strategy from MongoDB engineering guidelines.
metadata:
  author: MongoDB
  version: "1.0.0"
---

# MongoDB Query Optimizer

## When to Use
Activate this skill when:
- A MongoDB query is slow or causing performance problems
- Reviewing aggregation pipelines for efficiency
- Analyzing explain plan output from `db.collection.explain()`
- Designing indexes to support specific query patterns
- Troubleshooting high CPU, slow operations, or collection scans in Atlas or ops monitoring

---

## Step 1: Run an Explain Plan

Always start with the explain plan before optimizing.

```js
// Basic explain
db.orders.find({ status: "pending", userId: ObjectId("...") }).explain("executionStats")

// Aggregation explain
db.orders.explain("executionStats").aggregate([
  { $match: { status: "pending" } },
  { $group: { _id: "$userId", total: { $sum: "$amount" } } }
])
```

### Key Explain Fields to Read
| Field | What to Look For |
|---|---|
| `winningPlan.stage` | Should be `IXSCAN`, not `COLLSCAN` |
| `executionStats.totalDocsExamined` | Should be close to `nReturned` |
| `executionStats.nReturned` | Actual result count |
| `executionStats.executionTimeMillis` | Total execution time |
| `executionStats.totalKeysExamined` | Index keys scanned |
| `rejectedPlans` | Competing plans MongoDB considered |

### Red Flags
- `COLLSCAN` → no index used → add an index
- `totalDocsExamined >> nReturned` → low index selectivity or missing compound index
- `SORT` stage without `IXSCAN` → sort not covered by index
- Large `executionTimeMillis` with small result set → examine rejected plans and index usage

---

## Step 2: Index Strategy

### Create an Index for the Query
Follow the **ESR Rule** for compound indexes:
1. **E**quality fields first
2. **S**ort fields second  
3. **R**ange fields last

```js
// Query: find({ status: "active", age: { $gte: 18 } }).sort({ createdAt: -1 })
// ESR index:
db.users.createIndex({ status: 1, createdAt: -1, age: 1 })
```

### Covered Queries
A query is "covered" when all requested fields are in the index — MongoDB never reads the document.
```js
// Index: { userId: 1, status: 1, amount: 1 }
// Covered query (project only indexed fields):
db.orders.find({ userId: id }, { status: 1, amount: 1, _id: 0 })
```

### Partial Indexes
Index only documents that match a condition — smaller index, faster writes:
```js
db.orders.createIndex(
  { createdAt: 1 },
  { partialFilterExpression: { status: "pending" } }
)
```

### Sparse Indexes
Only index documents where the field exists:
```js
db.users.createIndex({ phone: 1 }, { sparse: true })
```

---

## Step 3: Aggregation Pipeline Optimization

### Pipeline Stage Order Matters
1. **`$match` as early as possible** — filters documents before expensive stages
2. **`$project` / `$unset` early** — reduce document size for downstream stages
3. **`$sort` before `$limit`** — MongoDB can short-circuit with SORT + LIMIT together
4. **`$lookup` late** — perform after filtering, never on the full collection
5. **`$group` after `$match`** — group fewer documents

```js
// BAD: expensive $unwind before $match
[
  { $unwind: "$items" },
  { $match: { "items.status": "active" } }
]

// GOOD: $match first (if possible at top level), then $unwind
[
  { $match: { status: "active" } },
  { $unwind: "$items" }
]
```

### $lookup Optimization
```js
// Add an index on the joined collection's field
db.products.createIndex({ _id: 1 })  // usually already indexed

// Use $match inside $lookup pipeline to reduce joined documents
{
  $lookup: {
    from: "inventory",
    let: { productId: "$_id" },
    pipeline: [
      { $match: { $expr: { $eq: ["$productId", "$$productId"] }, inStock: true } }
    ],
    as: "inventory"
  }
}
```

### Avoid `$where` and JavaScript Expressions
- `$where` executes JavaScript per document — extremely slow
- Use `$expr` with aggregation operators instead

### Use `$facet` Carefully
- `$facet` runs multiple sub-pipelines on the same input set — useful but memory-intensive
- Always `$match` and reduce the dataset before `$facet`

---

## Step 4: Query Patterns to Optimize

### Pagination
```js
// BAD: skip-based pagination degrades at high offsets
db.posts.find().sort({ _id: -1 }).skip(10000).limit(20)  // scans 10,020 docs

// GOOD: cursor-based / keyset pagination
db.posts.find({ _id: { $lt: lastSeenId } }).sort({ _id: -1 }).limit(20)
```

### Count Queries
```js
// BAD: counts entire collection
db.orders.find({ status: "active" }).count()

// GOOD: use countDocuments with index-covered filter
db.orders.countDocuments({ status: "active" })

// For estimated total (fast, uses metadata):
db.orders.estimatedDocumentCount()
```

### Distinct Values
```js
// Use an index on the field for fast distinct
db.users.createIndex({ country: 1 })
db.users.distinct("country")
```

### Text Search
```js
// Create text index
db.articles.createIndex({ title: "text", body: "text" })

// Query
db.articles.find({ $text: { $search: "mongodb performance" } },
                 { score: { $meta: "textScore" } })
            .sort({ score: { $meta: "textScore" } })
```

---

## Step 5: Monitoring & Profiling

### Enable the Profiler
```js
// Profile all queries taking > 100ms
db.setProfilingLevel(1, { slowms: 100 })

// Read the profiler output
db.system.profile.find().sort({ ts: -1 }).limit(10).pretty()
```

### Atlas Performance Advisor
- Regularly review Atlas Performance Advisor for auto-detected missing index suggestions
- Check the "Slow Query Logs" tab in Atlas for queries > 100ms
- Use Atlas Data Explorer's query shape analysis

### currentOp
```js
// Find currently running slow operations
db.adminCommand({ currentOp: 1, active: true, secs_running: { $gt: 5 } })

// Kill a long-running operation
db.adminCommand({ killOp: 1, op: <opid> })
```

---

## Optimization Checklist
- [ ] Ran `explain("executionStats")` and confirmed `IXSCAN`, not `COLLSCAN`
- [ ] `totalDocsExamined` ≈ `nReturned` (index is selective)
- [ ] Compound index fields ordered by ESR rule
- [ ] `$match` is the first pipeline stage in aggregation
- [ ] Pagination uses keyset/cursor pattern, not `skip`
- [ ] No `$where` or JavaScript operators in hot query paths
- [ ] `$lookup` has an index on the joined field
- [ ] Text search index created for full-text queries
- [ ] Profiler or Atlas slow query log reviewed
- [ ] Unused indexes identified and dropped
- [ ] Partial indexes used for sparse/filtered datasets
