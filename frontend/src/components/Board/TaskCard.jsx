// src/components/Board/TaskCard.jsx
export default function TaskCard({ task }) {
  return (
    <div
      style={{
        border: "1px solid #ccc",
        borderRadius: 4,
        padding: 8,
        marginBottom: 8,
        background: "#fff",
      }}
    >
      <div style={{ fontWeight: 600 }}>{task.title}</div>
      {task.description && (
        <div style={{ fontSize: 12, color: "#444" }}>{task.description}</div>
      )}
    </div>
  );
}
