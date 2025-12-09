// src/components/Board/Lane.jsx
import Column from "./Column.jsx";

export default function Lane({ lane, columns, tasksByLaneColumn }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `200px repeat(${columns.length}, 1fr)`,
        gap: 10,
        marginBottom: 10,
      }}
    >
      <div
        style={{
          fontWeight: "bold",
          border: "1px solid #ddd",
          padding: 10,
          background: "#f8f8f8",
        }}
      >
        {lane.name}
      </div>

      {columns.map((col) => (
        <Column
          key={col._id}
          laneId={lane._id}
          column={col}
          tasks={tasksByLaneColumn(lane._id, col._id)}
        />
      ))}
    </div>
  );
}
