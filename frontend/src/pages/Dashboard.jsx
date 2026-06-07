import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { Plus, Loader2, RefreshCw } from 'lucide-react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';

import Navbar from '../components/Navbar';
import KanbanColumn from '../components/KanbanColumn';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const COLUMNS = [
  { id: 'TODO',        label: 'To Do',       dotClass: 'dot-todo' },
  { id: 'IN_PROGRESS', label: 'In Progress',  dotClass: 'dot-progress' },
  { id: 'DONE',        label: 'Done',         dotClass: 'dot-done' },
];

const dropAnimation = {
  sideEffects: defaultDropAnimationSideEffects({ styles: { active: { opacity: '0.4' } } }),
};

export default function Dashboard() {
  const { user } = useAuth();
  const [tasks, setTasks]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [modalOpen, setModalOpen]   = useState(false);
  const [editingTask, setEditingTask]   = useState(null);
  const [defaultStatus, setDefaultStatus] = useState('TODO');
  const [activeTask, setActiveTask] = useState(null); // for DragOverlay

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/tasks');
      setTasks(data.tasks);
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  /* ---- Modal helpers ---- */
  const openAddModal = (status = 'TODO') => {
    setEditingTask(null);
    setDefaultStatus(status);
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const closeModal = () => { setModalOpen(false); setEditingTask(null); };

  /* ---- CRUD ---- */
  const handleSubmit = async (formData) => {
    try {
      if (editingTask) {
        const { data } = await api.put(`/tasks/${editingTask.id}`, formData);
        setTasks(prev => prev.map(t => t.id === editingTask.id ? data.task : t));
        toast.success('Task updated');
      } else {
        const { data } = await api.post('/tasks', formData);
        setTasks(prev => [data.task, ...prev]);
        toast.success('Task created');
      }
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Something went wrong');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(prev => prev.filter(t => t.id !== id));
      toast.success('Task deleted');
    } catch { toast.error('Failed to delete'); }
  };

  /* ---- Drag helpers ---- */
  const getTaskById    = (id) => tasks.find(t => t.id === id);
  const getStatusById  = (id) => COLUMNS.find(c => c.id === id) ? id : null;
  const getColumnOfTask = (id) => tasks.find(t => t.id === id)?.status;

  const handleDragStart = ({ active }) => {
    setActiveTask(getTaskById(active.id));
  };

  const handleDragOver = ({ active, over }) => {
    if (!over) return;

    const activeId = active.id;
    const overId   = over.id;
    if (activeId === overId) return;

    const activeStatus = getColumnOfTask(activeId);
    const overStatus   = getStatusById(overId) || getColumnOfTask(overId);

    if (!overStatus || activeStatus === overStatus) return;

    // Move to new column immediately for visual feedback
    setTasks(prev =>
      prev.map(t => t.id === activeId ? { ...t, status: overStatus } : t)
    );
  };

  const handleDragEnd = async ({ active, over }) => {
    const originalStatus = activeTask?.status;
    setActiveTask(null);
    if (!over) return;

    const activeId = active.id;
    const overId   = over.id;

    const task = getTaskById(activeId);
    if (!task) return;

    const overStatus = getStatusById(overId) || getColumnOfTask(overId);
    if (!overStatus) return;

    // Reorder within same column
    if (overStatus === originalStatus && activeId !== overId) {
      setTasks(prev => {
        const col = prev.filter(t => t.status === overStatus);
        const rest = prev.filter(t => t.status !== overStatus);
        const oldIdx = col.findIndex(t => t.id === activeId);
        const newIdx = col.findIndex(t => t.id === overId);
        return [...rest, ...arrayMove(col, oldIdx, newIdx)];
      });
      return;
    }

    // Cross-column move — persist to API
    if (originalStatus && originalStatus !== overStatus) {
      try {
        const { data } = await api.put(`/tasks/${activeId}`, { status: overStatus });
        setTasks(prev => prev.map(t => t.id === activeId ? data.task : t));
        toast.success(`Moved to ${COLUMNS.find(c => c.id === overStatus)?.label}`);
      } catch {
        toast.error('Failed to update task');
        fetchTasks(); // revert
      }
    }
  };

  /* ---- Stats ---- */
  const totalDone = tasks.filter(t => t.status === 'DONE').length;
  const progress  = tasks.length > 0 ? Math.round((totalDone / tasks.length) * 100) : 0;

  return (
    <div className="bg-dashboard-page">
      <Navbar />

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
        {/* Page header */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 style={{
                fontSize: 28, fontWeight: 700, letterSpacing: '-0.75px',
                color: 'var(--color-ink)', marginBottom: 4,
              }}>
                {getGreeting()}, {user?.name?.split(' ')[0]}
              </h1>
              <p style={{ fontSize: 15, color: 'var(--color-ink-muted)' }}>
                {tasks.length === 0
                  ? 'No tasks yet — add your first one below'
                  : `${totalDone} of ${tasks.length} tasks complete`}
              </p>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button id="refresh-btn" onClick={fetchTasks} className="btn-utility" title="Refresh">
                <RefreshCw size={14} />
              </button>
              <button id="add-task-btn" onClick={() => openAddModal('TODO')} className="btn-primary">
                <Plus size={15} />
                New task
              </button>
            </div>
          </div>

          {/* Progress bar */}
          {tasks.length > 0 && (
            <div style={{ marginTop: 16, maxWidth: 360 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--color-ink-muted)', marginBottom: 6 }}>
                <span>Progress</span>
                <span style={{ color: 'var(--color-ink)', fontWeight: 500 }}>{progress}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
        </div>

        {/* Drag hint */}
        {tasks.length > 0 && !loading && (
          <p style={{ fontSize: 12, color: 'var(--color-ink-faint)', marginBottom: 16 }}>
            Drag and drop tasks between columns to update status
          </p>
        )}

        {/* Board */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '64px 0' }}>
            <Loader2 size={28} style={{ color: 'var(--color-primary)', animation: 'spin 1s linear infinite' }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <div className="kanban-board">
              {COLUMNS.map(col => (
                <KanbanColumn
                  key={col.id}
                  column={col}
                  tasks={tasks.filter(t => t.status === col.id)}
                  onEdit={openEditModal}
                  onDelete={handleDelete}
                  onAddTask={openAddModal}
                />
              ))}
            </div>

            {/* Drag overlay — ghost card that follows cursor */}
            <DragOverlay dropAnimation={dropAnimation}>
              {activeTask ? (
                <div style={{ transform: 'rotate(2deg)', pointerEvents: 'none' }}>
                  <TaskCard
                    task={activeTask}
                    onEdit={() => {}}
                    onDelete={() => {}}
                  />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        )}
      </main>

      <TaskModal
        isOpen={modalOpen}
        onClose={closeModal}
        onSubmit={handleSubmit}
        task={editingTask}
        defaultStatus={defaultStatus}
      />
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
