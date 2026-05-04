import { Log } from "../middleware/logger";

const BASE_URL = "https://api.allorigins.win/get?url=";
const API_BASE = "http://20.207.122.201/evaluation-service";
const AUTH_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJyaWZzYW5hLjI2NDY3QGdnbmluZGlhLmRyb25hY2hhcnlhLmluZm8iLCJleHAiOjE3Nzc4Nzc5OTgsImlhdCI6MTc3Nzg3NzA5OCwiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6ImRmNTI0YTI4LWEwOWQtNGFjMy05ZGQ3LTFiMTI1MDYwYTllNyIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6InJpZnNhbmEgaXFiYWwiLCJzdWIiOiJiN2RhZGI0My1jNWVhLTRkZDctOWYwNy1jYWVkZWU2NjJlZWMifSwiZW1haWwiOiJyaWZzYW5hLjI2NDY3QGdnbmluZGlhLmRyb25hY2hhcnlhLmluZm8iLCJuYW1lIjoicmlmc2FuYSBpcWJhbCIsInJvbGxObyI6IjI2NDY3IiwiYWNjZXNzQ29kZSI6InVrc2RXVCIsImNsaWVudElEIjoiYjdkYWRiNDMtYzVlYS00ZGQ3LTlmMDctY2FlZGVlNjYyZWVjIiwiY2xpZW50U2VjcmV0IjoicVhYZXNOYlRmZGRjWlZIcCJ9.u3oy6FEt-djpV63GckoinWOYNy0QmAYISpTCxHpbsV8";

export async function fetchNotifications(params = {}) {
  await Log("frontend", "info", "api",
    `Fetching notifications with params: ${JSON.stringify(params)}`);

  const realUrl = new URL(`${API_BASE}/notifications`);
  if (params.limit)             realUrl.searchParams.set("limit", params.limit);
  if (params.page)              realUrl.searchParams.set("page", params.page);
  if (params.notification_type) realUrl.searchParams.set("notification_type", params.notification_type);

  realUrl.searchParams.set("token", AUTH_TOKEN);

  const proxyUrl = `${BASE_URL}${encodeURIComponent(realUrl.toString())}`;

  try {
    const res = await fetch(proxyUrl);

    if (!res.ok) {
      await Log("frontend", "error", "api",
        `Notifications API failed with status: ${res.status}`);
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    const wrapper = await res.json();
    if (!wrapper.contents) {
      throw new Error("Proxy returned empty response");
    }
    const data = JSON.parse(wrapper.contents);
    await Log("frontend", "info", "api",
      `Successfully fetched ${data.notifications?.length ?? 0} notifications`);
    return data.notifications || [];
  } catch (err) {
    await Log("frontend", "fatal", "api",
      `fetchNotifications crashed: ${err.message}`);
    throw err;
  }
}