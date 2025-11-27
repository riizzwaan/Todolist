import React, { useState, useEffect } from "react";

const EditTodo = ({ todo, onEditComplete }) => {
  const [description, setDescription] = useState(todo.description);
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  

  useEffect(() => {
    setDescription(todo.description);
  }, [todo]);

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleClose = () => {
    setIsEditing(false);
    setDescription(todo.description);
    setError(null);
  };

  const updateDescription = async (e) => {
    e.preventDefault();
    if (!description.trim()) {
      setError('Please enter a description');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      
      const response = await fetch(`https://todolist-h8sq.onrender.com/todos/${todo.todo_id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description,
          completed: todo.completed
        })
      });

      if (!response.ok) throw new Error('Failed to update todo');
      
      if (onEditComplete) onEditComplete();
      setIsEditing(false);
    } catch (err) {
      console.error('Error:', err);
      setError('Failed to update todo. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:text-blue-500 hover:bg-blue-50 transition-colors mr-2"
        onClick={handleEditClick}
        title="Edit todo"
      >
        ✎
      </button>

      {/* Modal */}
      {isEditing && (
        <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Task</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={handleClose}
                  disabled={isSubmitting}
                ></button>
              </div>
              <div className="modal-body">
                {error && <div className="alert alert-danger py-2">{error}</div>}
                <form onSubmit={updateDescription}>
                  <div className="mb-3">
                    <label htmlFor={`edit-todo-${todo.todo_id}`} className="form-label">
                      Task Description
                    </label>
                    <input
                      type="text"
                      className={`form-control ${error ? 'is-invalid' : ''}`}
                      id={`edit-todo-${todo.todo_id}`}
                      value={description}
                      onChange={(e) => {
                        setDescription(e.target.value);
                        if (error) setError(null);
                      }}
                      disabled={isSubmitting}
                      autoFocus
                    />
                  </div>
                </form>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={handleClose}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={updateDescription}
                  disabled={isSubmitting || !description.trim()}
                >
                  {isSubmitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Updating...
                    </>
                  ) : (
                    'Update Task'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default EditTodo;
