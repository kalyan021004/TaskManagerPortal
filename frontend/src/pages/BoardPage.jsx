// src/pages/BoardPage.jsx
import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DragDropContext } from "@hello-pangea/dnd";
import { socket } from "../socket";
import { getFullBoard } from "../api/boardApi";
import { createTask, moveTask } from "../api/taskApi";
import Column from "../components/Board/Column.jsx";

export default function BoardPage() {
    const { boardId } = useParams();
    const navigate = useNavigate();

    const [board, setBoard] = useState(null);
    const [lanes, setLanes] = useState([]);
    const [columns, setColumns] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    const [newTitle, setNewTitle] = useState("");
    const [selectedLaneId, setSelectedLaneId] = useState("");
    const [selectedColumnId, setSelectedColumnId] = useState("");

    const loadBoard = useCallback(async () => {
        try {
            setLoading(true);
            const res = await getFullBoard(boardId);
            const data = res.data;
            setBoard(data.board);
            setLanes(data.lanes);
            setColumns(data.columns);
            setTasks(data.tasks);
            if (data.lanes.length && !selectedLaneId) {
                setSelectedLaneId(data.lanes[0]._id);
            }
            if (data.columns.length && !selectedColumnId) {
                setSelectedColumnId(data.columns[0]._id);
            }
        } catch (err) {
            console.error(err);
            navigate("/dashboard");
        } finally {
            setLoading(false);
        }
    }, [boardId, navigate, selectedLaneId, selectedColumnId]);

    useEffect(() => {
        loadBoard();
    }, [loadBoard]);

    // SOCKET Setup
    useEffect(() => {
        if (!boardId) return;

        socket.emit("join_board", boardId);

        socket.on("task_created", (task) => {
            setTasks((prev) => [...prev, task]);
        });

        socket.on("task_moved", (task) => {
            // simple strategy: reload board to sync everything
            loadBoard();
        });

        socket.on("task_updated", (task) => {
            setTasks((prev) => prev.map((t) => (t._id === task._id ? task : t)));
        });

        socket.on("task_deleted", (taskId) => {
            setTasks((prev) => prev.filter((t) => t._id !== taskId));
        });

        return () => {
            socket.off("task_created");
            socket.off("task_moved");
            socket.off("task_updated");
            socket.off("task_deleted");
        };
    }, [boardId, loadBoard]);

    const tasksByLaneColumn = (laneId, columnId) =>
        tasks
            .filter((t) => {
                const laneMatch =
                    t.lane === laneId ||
                    (typeof t.lane === "object" && t.lane?._id === laneId);
                const colMatch =
                    t.column === columnId ||
                    (typeof t.column === "object" && t.column?._id === columnId);
                return laneMatch && colMatch;
            })
            .sort((a, b) => a.position - b.position);

    const handleCreateTask = async () => {
        if (!newTitle.trim() || !selectedLaneId || !selectedColumnId) return;
        try {
            const res = await createTask(boardId, {
                title: newTitle,
                laneId: selectedLaneId,
                columnId: selectedColumnId,
            });
            const { task } = res.data;
            setTasks((prev) => [...prev, task]);
            setNewTitle("");

            socket.emit("task_created", { boardId, task });
        } catch (err) {
            console.error(err);
            alert("Failed to create task");
        }
    };

    const onDragEnd = async (result) => {
        const { source, destination, draggableId } = result;
        if (!destination) return;

        if (
            source.droppableId === destination.droppableId &&
            source.index === destination.index
        ) {
            return;
        }

        const [sourceLaneId, sourceColumnId] = source.droppableId.split(":");
        const [destLaneId, destColumnId] = destination.droppableId.split(":");

        const payload = {
            boardId,
            taskId: draggableId,
            source: {
                laneId: sourceLaneId,
                columnId: sourceColumnId,
                index: source.index,
            },
            destination: {
                laneId: destLaneId,
                columnId: destColumnId,
                index: destination.index,
            },
        };

        try {
            await moveTask(payload);
            // simplest way: reload board state
            await loadBoard();
            socket.emit("task_moved", { boardId, taskId: draggableId });
        } catch (err) {
            console.error(err);
            alert("Failed to move task");
        }
    };

    if (loading || !board) {
        return <div style={{ padding: 20 }}>Loading board...</div>;
    }

    return (
        <div style={{ padding: 20 }}>
            <h2>{board.name}</h2>

            {/* Quick create task row */}
            <div
                style={{
                    display: "flex",
                    gap: 10,
                    margin: "10px 0 20px 0",
                    alignItems: "center",
                }}
            >
                <input
                    placeholder="New task title"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                />
                <select
                    value={selectedLaneId}
                    onChange={(e) => setSelectedLaneId(e.target.value)}
                >
                    {lanes.map((lane) => (
                        <option key={lane._id} value={lane._id}>
                            {lane.name}
                        </option>
                    ))}
                </select>
                <select
                    value={selectedColumnId}
                    onChange={(e) => setSelectedColumnId(e.target.value)}
                >
                    {columns.map((col) => (
                        <option key={col._id} value={col._id}>
                            {col.name}
                        </option>
                    ))}
                </select>
                <button onClick={handleCreateTask}>Add Task</button>
            </div>

            {/* Board grid */}
            <DragDropContext onDragEnd={onDragEnd}>
                {/* header row */}
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: `200px repeat(${columns.length}, 1fr)`,
                        gap: 10,
                        marginBottom: 10,
                    }}
                >
                    <div></div>
                    {columns.map((col) => (
                        <div
                            key={col._id}
                            style={{ textAlign: "center", fontWeight: "bold" }}
                        >
                            {col.name}
                        </div>
                    ))}
                </div>

                {/* each lane row */}
                {lanes.map((lane) => (
                    <div key={lane._id}>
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

                            {columns.map((col) => {
                                const bucketTasks = tasksByLaneColumn(lane._id, col._id);
                                return (
                                    <Column
                                        key={col._id}
                                        laneId={lane._id}
                                        column={col}
                                        tasks={bucketTasks}
                                    />
                                );
                            })}

                        </div>
                    </div>
                ))}
            </DragDropContext>
        </div>
    );
}
