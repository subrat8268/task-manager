import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, LayoutList } from 'lucide-react';
import TaskCard from './TaskCard';

export default function KanbanColumn({ column, tasks, onEdit, onDelete, onAddTask }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div className={`kanban-column${isOver ? ' drag-over' : ''}`}>
      {/* Column header */}
      <div className="column-header">
        <span className={`column-header-dot ${column.dotClass}`} />
        <span className="column-title">{column.label}</span>
        <span className="column-count">{tasks.length}</span>
      </div>

      {/* Droppable body */}
      <div ref={setNodeRef} className="column-body" style={{ minHeight: 120 }}>
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 ? (
            <div className="empty-state">
              <LayoutList size={20} style={{ marginBottom: 6, opacity: 0.4 }} />
              <span>No tasks</span>
              <span style={{ fontSize: 12, marginTop: 2 }}>Drag here or add one</span>
            </div>
          ) : (
            tasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))
          )}
        </SortableContext>
      </div>

      {/* Add task footer */}
      <div style={{ padding: '4px 8px 8px' }}>
        <button
          id={`add-to-${column.id}`}
          className="add-task-row"
          onClick={() => onAddTask(column.id)}
        >
          <Plus size={14} />
          Add task
        </button>
      </div>
    </div>
  );
}
