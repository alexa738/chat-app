const express = require("express");
const cors = require("cors");
const { createServer } = require("http");
const { Server } = require("socket.io");

const app = express();
app.use(cors());

const httpServer = createServer(app);

// Socket.io setup
const io = new Server(httpServer, {
  cors: { origin: "*", methods: ["GET", "POST"] }, // allow all for testing
});

// Store messages in memory
let messages = [];

io.on("connection", (socket) => {
  console.log("A user connected: " + socket.id);

  // Send chat history to new user
  socket.emit("chat history", messages);

  // Receive new message
  socket.on("chat message", (msg) => {
    messages.push(msg); // save message
    io.emit("chat message", msg); // broadcast to all users
  });

  // Delete message
  socket.on("delete message", (id) => {
    messages = messages.filter((msg) => msg.id !== id);
    io.emit("message deleted", id); // broadcast delete
  });

  socket.on("disconnect", () => {
    console.log("User disconnected: " + socket.id);
  });
});

const PORT = 5000;
httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
