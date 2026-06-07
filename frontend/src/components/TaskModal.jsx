import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const INITIAL = { title: '', description: '', status: 'TODO', priority: 'MEDIUM', dueDate: '' };

export default function TaskModal({ isOpen, onClose, onSubmit, task, defaultStatus }) {
  const [form, setForm] = useState(INITIAL);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(task
        ? { title: task.title || '', description: task.description || '', status: task.status || 'TODO', priority: task.priority || 'MEDIUM', dueDate: task.dueDate || '' }
        : { ...INITIAL, status: defaultStatus || 'TODO' }
      );
    }
  }, [task, isOpen, defaultStatus]);

  if (!isOpen) return null;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setLoading(true);
    await onSubmit({ ...form, dueDate: form.dueDate || null });
    setLoading(false);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h3 style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.25px', color: 'var(--color-ink)', margin: 0 }}>
            {task ? 'Edit task' : 'New task'}
          </h3>
          <button id="close-modal-btn" onClick={onClose} className="btn-ghost" style={{ padding: '4px', borderRadius: 6 }}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div style={{ marginBottom: 14 }}>
            <label className="label" htmlFor="task-title">Title *</label>
            <input
              id="task-title" name="title" type="text"
              value={form.title} onChange={handleChange}
              placeholder="What needs to be done?"
              required className="input-field"
              autoFocus
            />
          </div>

          {/* Description */}
          <div style={{ marginBottom: 14 }}>
            <label className="label" htmlFor="task-description">Description</label>
            <textarea
              id="task-description" name="description"
              value={form.description} onChange={handleChange}
              placeholder="Add more detail..."
              rows={3} className="input-field"
              style={{ resize: 'vertical', fontFamily: 'inherit' }}
            />
          </div>

          {/* Status + Priority */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
            <div>
              <label className="label" htmlFor="task-status">Status</label>
              <select id="task-status" name="status" value={form.status} onChange={handleChange} className="input-field">
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="task-priority">Priority</label>
              <select id="task-priority" name="priority" value={form.priority} onChange={handleChange} className="input-field">
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
          </div>

          {/* Due Date */}
          <div style={{ marginBottom: 20 }}>
            <label className="label" htmlFor="task-due-date">Due date</label>
            <input
              id="task-due-date" name="dueDate" type="date"
              value={form.dueDate} onChange={handleChange}
              className="input-field"
            />
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" onClick={onClose} className="btn-utility" style={{ flex: 1 }}>
              Cancel
            </button>
            <button
              id="submit-task-btn"
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{ flex: 1 }}
            >
              {loading
                ? <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                : task ? 'Save changes' : 'Create task'
              }
            </button>
          </div>
        </form>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
