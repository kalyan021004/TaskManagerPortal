// src/pages/Dashboard.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createBoard, joinBoard } from "../api/boardApi";

export default function Dashboard() {
  const [createName, setCreateName] = useState("");
  const [joinKey, setJoinKey] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleCreate = async () => {
    setError("");
    if (!createName.trim()) {
      setError("Board name is required");
      return;
    }
    try {
      const res = await createBoard(createName);
      const { board } = res.data; // based on backend controller
      // if your backend returns { board, lanes, columns } adjust accordingly
      localStorage.setItem("currentBoard", JSON.stringify(board));
      alert(`Share this board key: ${board.key}`);
      navigate(`/board/${board._id}`);
    } catch (err) {
      console.error(err);
      setError("Failed to create board");
    }
  };

  const handleJoin = async () => {
    setError("");
    if (!joinKey.trim()) {
      setError("Board key is required");
      return;
    }
    try {
      const res = await joinBoard(joinKey);
      const { board } = res.data;
      localStorage.setItem("currentBoard", JSON.stringify(board));
      navigate(`/board/${board._id}`);
    } catch (err) {
      console.error(err);
      setError("Invalid board key");
    }
  };

  return (
    <div
      style={{
        maxWidth: 800,
        margin: "40px auto",
        display: "flex",
        gap: 30,
      }}
    >
      <div style={{ flex: 1, border: "1px solid #ddd", padding: 20 }}>
        <h3>Create a new board</h3>
        <p>Give your board a name and get a shareable join key.</p>
        <input
          placeholder="Board name"
          value={createName}
          onChange={(e) => setCreateName(e.target.value)}
          style={{ width: "100%", marginBottom: 10 }}
        />
        <button onClick={handleCreate}>Create Board</button>
      </div>

      <div style={{ flex: 1, border: "1px solid #ddd", padding: 20 }}>
        <h3>Join an existing board</h3>
        <p>Enter the key shared by someone else.</p>
        <input
          placeholder="Board key"
          value={joinKey}
          onChange={(e) => setJoinKey(e.target.value)}
          style={{ width: "100%", marginBottom: 10 }}
        />
        <button onClick={handleJoin}>Join Board</button>
      </div>

      {error && (
        <p style={{ color: "red", position: "absolute", bottom: 15 }}>
          {error}
        </p>
      )}
    </div>
  );
}
