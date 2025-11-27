import React, { Fragment, useEffect, useState } from "react";

const ListTodos = ({ refreshSignal }) => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // inline edit state
  const [editingId, setEditingId] = useState(null);
  const [editingDescription, setEditingDescription] = useState("");
  const [editingSubmitting, setEditingSubmitting] = useState(false);
  const [editingError, setEditingError] = useState(null);

  const getTodos = async () => {
    try {
      setLoading(true);
      const response = await fetch("https://todolist-h8sq.onrender.com/todos");
      if (!response.ok) throw new Error("Failed to fetch todos");
      const jsonData = await response.json();
      setTodos(jsonData);
      setError(null);
    } catch (err) {
      console.error("Error:", err);
      setError("Failed to load todos. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const deleteTodo = async (id) => {
    if (!window.confirm("Are you sure you want to delete this todo?")) return;

    try {
      const response = await fetch(`https://todolist-h8sq.onrender.com/todos/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete todo");

      // Optimistic UI update
      setTodos((prev) => prev.filter((todo) => todo.todo_id !== id));
    } catch (err) {
      console.error("Error:", err);
      alert("Failed to delete todo. Please try again.");
      await getTodos();
    }
  };

  const toggleComplete = async (id, currentStatus) => {
    try {
      const targetTodo = todos.find((todo) => todo.todo_id === id);
      if (!targetTodo) {
        console.error("Todo not found for toggleComplete", id);
        return;
      }

      const response = await fetch(`https://todolist-h8sq.onrender.com/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: targetTodo.description,
          completed: !currentStatus,
        }),
      });

      if (!response.ok) throw new Error("Failed to update todo");

      setTodos((prev) =>
        prev.map((todo) =>
          todo.todo_id === id ? { ...todo, completed: !currentStatus } : todo
        )
      );
    } catch (err) {
      console.error("Error:", err);
      alert("Failed to update todo status. Please try again.");
      await getTodos();
    }
  };

  // inline edit helpers
  const startEdit = (todo) => {
    setEditingId(todo.todo_id);
    setEditingDescription(todo.description || "");
    setEditingError(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingDescription("");
    setEditingError(null);
  };

  const saveEdit = async (todo) => {
    if (!editingDescription.trim()) {
      setEditingError("Please enter a description");
      return;
    }

    try {
      setEditingSubmitting(true);
      setEditingError(null);

      const response = await fetch(
        `https://todolist-h8sq.onrender.com/todos/${todo.todo_id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            description: editingDescription,
            completed: todo.completed,
          }),
        }
      );

      if (!response.ok) throw new Error("Failed to update todo");

      await getTodos();
      cancelEdit();
    } catch (err) {
      console.error("Error:", err);
      setEditingError("Failed to update todo. Please try again.");
    } finally {
      setEditingSubmitting(false);
    }
  };

  useEffect(() => {
    getTodos();
  }, [refreshSignal]);

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div
          className="h-6 w-6 animate-spin rounded-full border-2 border-orange-400 border-t-transparent"
          aria-label="Loading todos"
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 text-red-700 px-4 py-3 text-sm flex items-center justify-between">
        <span>{error}</span>
        <button
          className="ml-4 inline-flex items-center rounded-lg border border-red-200 px-3 py-1 text-xs font-medium hover:bg-red-100 transition-colors"
          onClick={getTodos}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {todos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 py-6 text-center text-sm text-slate-500">
          No todos yet. Add one to get started!
        </div>
      ) : (
        <>
          <div className="max-h-72 md:max-h-80 overflow-y-auto pr-1 space-y-2">
            <ul>
              {todos.map((todo) => {
                const isEditing = editingId === todo.todo_id;

                return (
                  <li
                    key={todo.todo_id}
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm shadow-sm transition-all duration-150 ${
                      todo.completed
                        ? "bg-slate-100/80 border-slate-200 opacity-80"
                        : "bg-white/90 border-slate-100 hover:border-orange-200 hover:shadow-md"
                    }`}
                  >
                    <div className="flex items-center gap-3 grow">
                      <input
                        className="h-5 w-5 cursor-pointer rounded-full border-2 border-slate-300 text-orange-400 focus:ring-2 focus:ring-orange-300 focus:ring-offset-1"
                        type="checkbox"
                        checked={todo.completed || false}
                        onChange={() =>
                          toggleComplete(todo.todo_id, todo.completed)
                        }
                        id={`todo-${todo.todo_id}`}
                      />

                      {isEditing ? (
                        <div className="flex flex-col gap-1 w-full">
                          <input
                            type="text"
                            className={`w-full rounded-lg border px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-400 ${
                              editingError
                                ? "border-red-300"
                                : "border-slate-200"
                            }`}
                            value={editingDescription}
                            onChange={(e) => {
                              setEditingDescription(e.target.value);
                              if (editingError) setEditingError(null);
                            }}
                            disabled={editingSubmitting}
                            autoFocus
                          />
                          {editingError && (
                            <span className="text-xs text-red-500">
                              {editingError}
                            </span>
                          )}
                        </div>
                      ) : (
                        <label
                          className={`cursor-pointer leading-snug ${
                            todo.completed
                              ? "text-slate-400 line-through"
                              : "text-slate-800"
                          }`}
                          htmlFor={`todo-${todo.todo_id}`}
                        >
                          {todo.description}
                        </label>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pl-3">
                      {isEditing ? (
                        <>
                          <button
                            className="inline-flex items-center justify-center rounded-full bg-orange-500 px-3 py-1 text-xs font-medium text-white hover:bg-orange-600 disabled:opacity-60"
                            onClick={() => saveEdit(todo)}
                            disabled={editingSubmitting}
                          >
                            Save
                          </button>
                          <button
                            className="inline-flex items-center justify-center rounded-full px-3 py-1 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-60"
                            onClick={cancelEdit}
                            disabled={editingSubmitting}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:text-blue-500 hover:bg-blue-50 transition-colors"
                            onClick={() => startEdit(todo)}
                            title="Edit todo"
                          >
                            ✎
                          </button>
                          <button
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                            onClick={() => deleteTodo(todo.todo_id)}
                            title="Delete todo"
                          >
                            ×
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex justify-between items-center text-xs text-slate-400 pt-1 px-1">
            <span>
              {todos.filter((t) => t.completed).length} of {todos.length}{" "}
              completed
            </span>
          </div>
        </>
      )}
    </div>
  );
};

export default ListTodos;