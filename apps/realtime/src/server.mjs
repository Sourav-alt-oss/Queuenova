import { createServer } from "node:http";
import { Server } from "socket.io";
const port = Number(process.env.PORT || 4000);
const origins = (process.env.SOCKET_ALLOWED_ORIGINS || "http://localhost:3000")
  .split(",")
  .map((s) => s.trim());
const http = createServer((req, res) => {
  const ok = req.method === "GET" && req.url === "/health";
  res.writeHead(ok ? 200 : 404, { "Content-Type": "application/json" });
  res.end(
    JSON.stringify(
      ok
        ? {
            status: "ok",
            service: "queuenova-realtime",
            mode: "foundation-only",
          }
        : { error: "Not found" },
    ),
  );
});
const io = new Server(http, {
  cors: { origin: origins },
  allowRequest: (req, cb) =>
    cb(null, !req.headers.origin || origins.includes(req.headers.origin)),
});
// No privileged events or customer data until authenticated rooms are implemented.
io.on("connection", (socket) =>
  socket.emit("foundation:ready", { mode: "foundation-only" }),
);
http.listen(port, "127.0.0.1", () =>
  console.log(`QueueNova realtime foundation: http://localhost:${port}/health`),
);
