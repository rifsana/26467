import { Log } from "../middleware/logger";

const TYPE_WEIGHT = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

function scoreNotification(notification, now, oldestTs) {
  const typeWeight = TYPE_WEIGHT[notification.Type] ?? 1;

  const ts = new Date(notification.Timestamp).getTime();
  const range = now - oldestTs || 1;
  const recencyScore = (ts - oldestTs) / range;

  return typeWeight * 0.7 + recencyScore * 0.3;
}

export async function getTopNPriority(notifications, n) {
  await Log("frontend", "info", "utils",
    `Computing top ${n} priority notifications from ${notifications.length} total`);

  if (!notifications.length) return [];

  const now = Date.now();
  const oldestTs = Math.min(
    ...notifications.map((n) => new Date(n.Timestamp).getTime())
  );

  const scored = notifications.map((notif) => ({
    ...notif,
    _score: scoreNotification(notif, now, oldestTs),
  }));

  scored.sort((a, b) => b._score - a._score);

  const result = scored.slice(0, n);

  await Log("frontend", "debug", "utils",
    `Top ${n} computed. Highest score: ${result[0]?._score?.toFixed(3)}`);

  return result;
}