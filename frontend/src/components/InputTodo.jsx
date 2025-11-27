import React, { useState } from "react";

const InputTodo = ({ onTodoAdded }) => {
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const onSubmitForm = async (e) => {
    e.preventDefault();
    if (!description.trim()) {
      setError('Please enter a task');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      
      const body = { description };
      const response = await fetch("https://todolist-h8sq.onrender.com/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) throw new Error('Failed to add todo');
      
      setDescription("");
      if (onTodoAdded) onTodoAdded();
    } catch (err) {
      console.error('Error:', err);
      setError('Failed to add todo. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      <form
        onSubmit={onSubmitForm}
        className="w-full max-w-md flex items-stretch gap-3"
      >
        <input
          type="text"
          className={`flex-1 rounded-full border px-4 py-2.5 text-sm outline-none bg-slate-50/80 focus:bg-white focus:ring-2 focus:ring-orange-300 focus:border-orange-400 ${
            error ? 'border-red-300' : 'border-slate-200'
          }`}
          placeholder="Add your task"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (error) setError(null);
          }}
          disabled={isSubmitting}
          autoFocus
        />
        <button
          type="submit"
          disabled={isSubmitting || !description.trim()}
          className="shrink-0 rounded-full bg-orange-500 px-6 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-orange-600 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
        >
          {isSubmitting ? 'Adding…' : 'Add Task'}
        </button>
      </form>
      {error && (
        <div className="mt-2 text-xs text-red-500 text-center max-w-md">
          {error}
        </div>
      )}
    </div>
  );
};

export default InputTodo;
