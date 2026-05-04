const LOG_API = "http://20.207.122.201/evaluation-service/logs";
const AUTH_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJyaWZzYW5hLjI2NDY3QGdnbmluZGlhLmRyb25hY2hhcnlhLmluZm8iLCJleHAiOjE3Nzc4Nzc5OTgsImlhdCI6MTc3Nzg3NzA5OCwiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6ImRmNTI0YTI4LWEwOWQtNGFjMy05ZGQ3LTFiMTI1MDYwYTllNyIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6InJpZnNhbmEgaXFiYWwiLCJzdWIiOiJiN2RhZGI0My1jNWVhLTRkZDctOWYwNy1jYWVkZWU2NjJlZWMifSwiZW1haWwiOiJyaWZzYW5hLjI2NDY3QGdnbmluZGlhLmRyb25hY2hhcnlhLmluZm8iLCJuYW1lIjoicmlmc2FuYSBpcWJhbCIsInJvbGxObyI6IjI2NDY3IiwiYWNjZXNzQ29kZSI6InVrc2RXVCIsImNsaWVudElEIjoiYjdkYWRiNDMtYzVlYS00ZGQ3LTlmMDctY2FlZGVlNjYyZWVjIiwiY2xpZW50U2VjcmV0IjoicVhYZXNOYlRmZGRjWlZIcCJ9.u3oy6FEt-djpV63GckoinWOYNy0QmAYISpTCxHpbsV8";

export async function Log(stack, level, pkg, message) {
  try {
    fetch(LOG_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${AUTH_TOKEN}`,
      },
      body: JSON.stringify({ stack, level, package: pkg, message }),
    }).catch(() => {});
    console.log(`[${level.toUpperCase()}][${pkg}] ${message}`);
  } catch (err) {
    console.error("[Logger Error]", err.message);
  }
}