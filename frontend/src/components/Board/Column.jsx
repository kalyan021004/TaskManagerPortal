// src/components/Board/Column.jsx
import { Droppable, Draggable } from "@hello-pangea/dnd";
import TaskCard from "./TaskCard.jsx";

export default function Column({ laneId, column, tasks }) {
  const droppableId = `${laneId}:${column._id}`;

  return (
    <Droppable droppableId={droppableId}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.droppableProps}
          style={{
            minHeight: 80,
            border: "1px solid #ddd",
            padding: 8,
            background: snapshot.isDraggingOver ? "#e6f7ff" : "#fafafa",
          }}
        >
          {tasks.map((task, index) => (
            <Draggable draggableId={task._id} index={index} key={task._id}>
              {(dragProvided, dragSnapshot) => (
                <div
                  ref={dragProvided.innerRef}
                  {...dragProvided.draggableProps}
                  {...dragProvided.dragHandleProps}
                  style={{
                    ...dragProvided.draggableProps.style,
                    userSelect: "none",
                    marginBottom: 8,
                    borderRadius: 4,
                    boxShadow: dragSnapshot.isDragging
                      ? "0 2px 8px rgba(0,0,0,0.3)"
                      : "none",
                  }}
                >
                  <TaskCard task={task} />
                </div>
              )}
            </Draggable>
          ))}
          {provided.placeholder}
        </div>
      )}
    </Droppable>
  );
}
