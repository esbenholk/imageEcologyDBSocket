import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Allow all origins (adjust for production)
    methods: ["GET", "POST"],
  },
});

// Example variable for your target game socket ID
let GameSocketID = null;

io.on("connection", (socket) => {
  console.log("New client connected:", socket.id);

  // Register this socket as the game socket (for example)
  if (!GameSocketID) {
    GameSocketID = socket.id;
    console.log("GameSocketID set:", GameSocketID);
  }

  // Handle 'hello' event from clients
  socket.on("hello", (data) => {
    console.log(`${data.name} says hi`, socket.id, data);

    // Send 'hello' event to the main game socket (or everyone)
    if (GameSocketID) {
      io.to(GameSocketID).emit("hello", data);
    } else {
      console.warn("GameSocketID not set yet!");
    }
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
    if (socket.id === GameSocketID) {
      GameSocketID = null;
      console.log("GameSocketID cleared");
    }
  });
});

app.get("/", (req, res) => {
  res.send("Socket.IO server is running ✅");
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
