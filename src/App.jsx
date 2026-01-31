import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";

// Connect to backend
const socket = io("http://localhost:5000");

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [username, setUsername] = useState("");
  const [nameSet, setNameSet] = useState(false);
  const messagesEndRef = useRef(null);

  // Listen for messages & delete
  useEffect(() => {
    // Load chat history
    socket.on("chat history", (msgs) => setMessages(msgs));

    // Receive new messages
    socket.on("chat message", (msg) => setMessages((prev) => [...prev, msg]));

    // Receive deleted messages
    socket.on("message deleted", (id) =>
      setMessages((prev) => prev.filter((msg) => msg.id !== id))
    );

    return () => {
      socket.off("chat history");
      socket.off("chat message");
      socket.off("message deleted");
    };
  }, []);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Send message
  const sendMessage = () => {
    if (!input.trim()) return;
    const msg = {
      id: Date.now(),
      username,
      message: input,
      time: new Date().toLocaleTimeString(),
    };
    socket.emit("chat message", msg);
    setInput("");
  };

  // Delete message
  const deleteMessage = (id) => socket.emit("delete message", id);

  const handleKeyPress = (e) => e.key === "Enter" && sendMessage();

  if (!nameSet)
    return (
      <div style={styles.container}>
        <h1>Enter your username</h1>
        <input
          type="text"
          placeholder="Your name..."
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={styles.input}
        />
        <button
          style={styles.button}
          onClick={() => username.trim() && setNameSet(true)}
        >
          Start Chat
        </button>
      </div>
    );

  return (
    <div style={styles.container}>
      <h1 style={styles.header}>React + Socket.io Chat 🚀</h1>

      <div style={styles.chatBox}>
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              ...styles.message,
              backgroundColor:
                msg.username === username ? "#DCF8C6" : "#e0e0e0",
              textAlign: msg.username === username ? "right" : "left",
            }}
          >
            <strong>{msg.username}</strong> [{msg.time}]: {msg.message}

            {msg.username === username && (
              <button
                style={styles.deleteBtn}
                onClick={() => deleteMessage(msg.id)}
              >
                ❌
              </button>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div style={styles.inputBox}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Type a message..."
          style={styles.input}
        />
        <button style={styles.button} onClick={sendMessage}>
          Send
        </button>
      </div>
    </div>
  );
}

// Inline CSS
const styles = {
  container: { maxWidth: 500, margin: "50px auto", fontFamily: "Arial", textAlign: "center" },
  header: { marginBottom: 20 },
  chatBox: {
    height: 400,
    border: "1px solid #ccc",
    padding: 10,
    overflowY: "scroll",
    marginBottom: 10,
    backgroundColor: "#f9f9f9",
    borderRadius: 8,
  },
  message: { padding: "5px 10px", margin: "5px 0", borderRadius: 5, display: "inline-block", maxWidth: "80%", wordBreak: "break-word", position: "relative" },
  inputBox: { display: "flex" },
  input: { flex: 1, padding: 10, fontSize: 16, borderRadius: "5px 0 0 5px", border: "1px solid #ccc" },
  button: { padding: "10px 20px", fontSize: 16, borderRadius: "0 5px 5px 0", border: "none", backgroundColor: "#4CAF50", color: "white", cursor: "pointer" },
  deleteBtn: { marginLeft: 10, background: "red", color: "white", border: "none", borderRadius: "50%", cursor: "pointer", padding: "3px 7px", fontSize: 12 },
};
