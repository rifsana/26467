# Stage 1

## Approach

### Priority Scoring

Each notification is scored using a weighted combination of **type weight** and **recency**:

```
score = (type_weight × 0.7) + (recency_score × 0.3)
```

| Type      | Weight |
|-----------|--------|
| Placement | 3      |
| Result    | 2      |
| Event     | 1      |

**Recency score** is normalised between 0 and 1:

```
recency = (timestamp - oldest_timestamp) / (now - oldest_timestamp)
```

This ensures newer notifications score closer to 1, older ones closer to 0, regardless of absolute time values.

### Selecting Top N

After scoring, all notifications are sorted descending by score. The first N entries are returned. This runs in **O(k log k)** where k is the total number of fetched notifications.

### Maintaining Top N Efficiently as New Notifications Arrive

Since new notifications keep coming in, a full re-sort on every update would be inefficient at scale. The efficient approach is a **min-heap of size N**:

- Maintain a min-heap (priority queue) of the top N notifications, keyed by score.
- On each new notification: compute its score and compare with the heap's minimum.
  - If score > heap minimum → evict the minimum, insert the new notification.
  - Otherwise → discard.
- Heap insert/evict is **O(log N)** regardless of total notification count.

This avoids rescoring or sorting the entire dataset on every incoming notification, making it suitable for real-time streams.

### Implementation

The standalone implementation is in `priority.js` at the repository root. It:

1. Fetches notifications from the evaluation API (up to 100 per page).
2. Scores each notification using the formula above.
3. Returns the top N sorted by score, printed to stdout.

**Run:**
```bash
node priority.js 10
```

**Output columns:** rank, type, score, timestamp, message.
