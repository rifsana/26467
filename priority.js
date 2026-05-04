/**
 * Stage 1 - Priority Inbox
 * Fetches notifications from the API and computes top-N by priority.
 * Priority = 70% type weight (Placement > Result > Event) + 30% recency score.
 *
 * Usage: node priority.js [topN]
 *   e.g. node priority.js 10
 */

const API_BASE = "http://20.207.122.201/evaluation-service";
const AUTH_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJyaWZzYW5hLjI2NDY3QGdnbmluZGlhLmRyb25hY2hhcnlhLmluZm8iLCJleHAiOjE3Nzc4Nzc5OTgsImlhdCI6MTc3Nzg3NzA5OCwiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6ImRmNTI0YTI4LWEwOWQtNGFjMy05ZGQ3LTFiMTI1MDYwYTllNyIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6InJpZnNhbmEgaXFiYWwiLCJzdWIiOiJiN2RhZGI0My1jNWVhLTRkZDctOWYwNy1jYWVkZWU2NjJlZWMifSwiZW1haWwiOiJyaWZzYW5hLjI2NDY3QGdnbmluZGlhLmRyb25hY2hhcnlhLmluZm8iLCJuYW1lIjoicmlmc2FuYSBpcWJhbCIsInJvbGxObyI6IjI2NDY3IiwiYWNjZXNzQ29kZSI6InVrc2RXVCIsImNsaWVudElEIjoiYjdkYWRiNDMtYzVlYS00ZGQ3LTlmMDctY2FlZGVlNjYyZWVjIiwiY2xpZW50U2VjcmV0IjoicVhYZXNOYlRmZGRjWlZIcCJ9.u3oy6FEt-djpV63GckoinWOYNy0QmAYISpTCxHpbsV8";

const TYPE_WEIGHT = { Placement: 3, Result: 2, Event: 1 };

function score(notification, now, oldestTs) {
  const weight = TYPE_WEIGHT[notification.Type] ?? 1;
  const ts = new Date(notification.Timestamp).getTime();
  const range = now - oldestTs || 1;
  const recency = (ts - oldestTs) / range;
  return weight * 0.7 + recency * 0.3;
}

function getTopN(notifications, n) {
  if (!notifications.length) return [];
  const now = Date.now();
  const oldestTs = Math.min(...notifications.map((n) => new Date(n.Timestamp).getTime()));
  return notifications
    .map((notif) => ({ ...notif, _score: score(notif, now, oldestTs) }))
    .sort((a, b) => b._score - a._score)
    .slice(0, n);
}

async function fetchAllNotifications() {
  const url = new URL(`${API_BASE}/notifications`);
  url.searchParams.set("limit", "100");
  url.searchParams.set("page", "1");
  url.searchParams.set("token", AUTH_TOKEN);

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${AUTH_TOKEN}` },
  });

  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  return data.notifications || [];
}

async function main() {
  const topN = parseInt(process.argv[2], 10) || 10;
  console.log(`Fetching notifications and computing top ${topN} by priority...\n`);

  const notifications = await fetchAllNotifications();
  console.log(`Fetched ${notifications.length} notifications total.\n`);

  const top = getTopN(notifications, topN);

  console.log(`Top ${topN} Priority Notifications:`);
  console.log("=".repeat(60));
  top.forEach((n, i) => {
    console.log(
      `#${String(i + 1).padStart(2)}  [${n.Type.padEnd(9)}]  Score: ${n._score.toFixed(3)}  |  ${n.Timestamp}  |  ${n.Message}`
    );
  });
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
