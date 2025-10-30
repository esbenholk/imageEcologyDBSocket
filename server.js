import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// Heroku sits behind a proxy
app.set("trust proxy", 1);

const server = createServer(app);

const io = new Server(server, {
  path: "/socket.io/",
  allowEIO3: true,
  cors: { origin: "*", methods: ["GET", "POST"], credentials: true },
  pingInterval: 25000,
  pingTimeout: 60000,
});
app.set("trust proxy", 1);

let GameSocketID = null;

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  if (!GameSocketID) {
    GameSocketID = socket.id;
    console.log("GameSocketID set:", GameSocketID);
  }

  socket.on("hello", (data) => {
    console.log(`${data?.name ?? "unknown"} says hi`, socket.id, data);
    if (GameSocketID) io.to(GameSocketID).emit("hello", data);
  });

  socket.on("disconnect", (reason) => {
    console.log("Disconnected:", socket.id, reason);
    if (socket.id === GameSocketID) GameSocketID = null;
  });
});

app.get("/", (_, res) => res.send("Socket.IO server is running ✅"));

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`Server on ${PORT}`));
