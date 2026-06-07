import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Pencil, Trash2, Calendar } from 'lucide-react';

const PRIORITY_CONFIG = {
  HIGH:   { label: 'High',   cls: 'badge-high' },
  MEDIUM: { label: 'Medium', cls: 'badge-medium' },
  LOW:    { label: 'Low',    cls: 'badge-low' },
};

export default function TaskCard({ task, onEdit, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.MEDIUM;

  const formatDate = (d) => {
    if (!d) return null;
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const isOverdue = task.dueDate && task.status !== 'DONE' && new Date(task.dueDate) < new Date();

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`task-card${isDragging ? ' is-dragging' : ''}`}
    >
      {/* Actions (hidden until hover via CSS) */}
      <div className="task-card-actions">
        <button
          id={`edit-task-${task.id}`}
          className="task-action-btn"
          title="Edit"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); onEdit(task); }}
        >
          <Pencil size={13} />
        </button>
        <button
          id={`delete-task-${task.id}`}
          className="task-action-btn delete"
          title="Delete"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
        >
          <Trash2 size={13} />
        </button>
      </div>

      {/* Priority badge */}
      <div style={{ marginBottom: 8 }}>
        <span className={`badge ${priority.cls}`}>{priority.label}</span>
      </div>

      {/* Title */}
      <p style={{
        fontSize: 14,
        fontWeight: 500,
        color: task.status === 'DONE' ? 'var(--color-ink-faint)' : 'var(--color-ink)',
        textDecoration: task.status === 'DONE' ? 'line-through' : 'none',
        lineHeight: 1.45,
        marginBottom: task.description ? 6 : 0,
        paddingRight: 32, // space for action buttons
      }}>
        {task.title}
      </p>

      {/* Description */}
      {task.description && (
        <p style={{
          fontSize: 13, color: 'var(--color-ink-muted)',
          lineHeight: 1.4, marginBottom: 0,
          display: '-webkit-box', WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {task.description}
        </p>
      )}

      {/* Due date */}
      {task.dueDate && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 4, marginTop: 10,
          fontSize: 12,
          color: isOverdue ? '#c0392b' : 'var(--color-ink-faint)',
        }}>
          <Calendar size={11} />
          <span>{formatDate(task.dueDate)}{isOverdue ? ' · Overdue' : ''}</span>
        </div>
      )}
    </div>
  );
}
