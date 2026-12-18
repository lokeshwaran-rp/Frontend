import { useState, useEffect, useCallback } from 'react';
import {
  PlusCircle,
  RefreshCw,
  GitBranch,
  CheckCircle2,
  Clock,
  Lock,
  Eye,
  UserCheck,
  Layers
} from 'lucide-react';
import {
  createTask,
  fetchCreatedTasks,
  fetchExecutors,
  fetchDependencyStatus,
  fetchExecutionStatus
} from '../api/taskApi';
import { extractErrorMessage } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import TaskDetailModal from '../components/TaskDetailModal';

export default function CreatorDashboard() {
  const [tasks, setTasks] = useState([]);
  const [executors, setExecutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedExecutorId, setAssignedExecutorId] = useState('');
  const [dependencyTaskId, setDependencyTaskId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [feedback, setFeedback] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  const [depStatus, setDepStatus] = useState(null);
  const [execStatus, setExecStatus] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [taskList, executorList] = await Promise.all([
        fetchCreatedTasks(),
        fetchExecutors().catch(() => [])
      ]);
      setTasks(taskList);
      setExecutors(executorList);
      setAssignedExecutorId((prev) => prev || (executorList[0]?.id ?? ''));
    } catch (err) {
      setFeedback({ type: 'error', message: extractErrorMessage(err, 'Failed to load dashboard data') });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim() || null,
        assignedExecutorId: assignedExecutorId.trim(),
        dependencyTaskId: dependencyTaskId || null
      };
      const res = await createTask(payload);
      setFeedback({ type: 'success', message: res.message || 'Task created successfully in MongoDB.' });
      setTitle('');
      setDescription('');
      setDependencyTaskId('');
      await loadData();
    } catch (err) {
      setFeedback({ type: 'error', message: extractErrorMessage(err, 'Could not create task') });
    } finally {
      setSubmitting(false);
    }
  };

  const handleInspectTask = async (task) => {
    setSelectedTask(task);
    setModalOpen(true);
    setModalLoading(true);
    setModalError('');
    setDepStatus(null);
    setExecStatus(null);

    try {
      const [dep, exec] = await Promise.all([
        fetchDependencyStatus(task.id),
        fetchExecutionStatus(task.id)
      ]);
      setDepStatus(dep);
      setExecStatus(exec);
    } catch (err) {
      setModalError(extractErrorMessage(err, 'Failed to fetch live task status'));
    } finally {
      setModalLoading(false);
    }
  };

  const completedCount = tasks.filter((t) => t.status === 'COMPLETED').length;
  const pendingCount = tasks.filter((t) => t.status === 'PENDING').length;
  const blockedCount = tasks.filter((t) => t.status === 'PENDING' && !t.eligibleForExecution).length;

  const filteredTasks = tasks.filter((t) => (filter === 'ALL' ? true : t.status === filter));

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Creator Workspace</h1>
          <p className="muted">Define dependency-ordered tasks, assign executors, and monitor live MongoDB execution status.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={loadData} disabled={loading}>
          <RefreshCw size={16} className={loading ? 'spin' : ''} />
          Refresh State
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue"><Layers size={20} /></div>
          <div>
            <span className="stat-label">Total Created</span>
            <strong className="stat-value">{tasks.length}</strong>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber"><Clock size={20} /></div>
          <div>
            <span className="stat-label">Pending</span>
            <strong className="stat-value">{pendingCount}</strong>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red"><Lock size={20} /></div>
          <div>
            <span className="stat-label">Blocked by Dependency</span>
            <strong className="stat-value">{blockedCount}</strong>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><CheckCircle2 size={20} /></div>
          <div>
            <span className="stat-label">Completed</span>
            <strong className="stat-value">{completedCount}</strong>
          </div>
        </div>
      </div>

      {feedback && (
        <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {feedback.message}
        </div>
      )}

      <div className="creator-layout">
        <section className="card">
          <div className="card-header">
            <h2><PlusCircle size={18} /> Create New Task</h2>
            <p className="muted-sm">Link an optional prerequisite task to enforce execution order.</p>
          </div>

          <form onSubmit={handleCreateTask} className="form-stack">
            <div className="form-group">
              <label htmlFor="task-title">Task Title *</label>
              <input
                id="task-title"
                type="text"
                required
                minLength={2}
                placeholder="e.g., Develop Backend APIs"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="task-desc">Description (optional)</label>
              <textarea
                id="task-desc"
                rows={3}
                placeholder="Scope or execution notes..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="task-executor">Assign to Executor *</label>
              {executors.length > 0 ? (
                <select
                  id="task-executor"
                  required
                  value={assignedExecutorId}
                  onChange={(e) => setAssignedExecutorId(e.target.value)}
                >
                  <option value="">-- Select Executor --</option>
                  {executors.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.name} ({ex.email})
                    </option>
                  ))}
                </select>
              ) : (
                <>
                  <input
                    id="task-executor"
                    type="text"
                    required
                    placeholder="Enter registered EXECUTOR MongoDB ID"
                    value={assignedExecutorId}
                    onChange={(e) => setAssignedExecutorId(e.target.value)}
                  />
                  <span className="hint-text">No EXECUTOR accounts found yet. Register an EXECUTOR user first or paste their ID.</span>
                </>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="task-dependency">
                <GitBranch size={14} /> Dependency Task (optional)
              </label>
              <select
                id="task-dependency"
                value={dependencyTaskId}
                onChange={(e) => setDependencyTaskId(e.target.value)}
              >
                <option value="">None (No prerequisite task)</option>
                {tasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} [{t.status}]
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              {submitting ? 'Creating Task...' : 'Create Task'}
            </button>
          </form>
        </section>

        <section className="card">
          <div className="card-header row-between">
            <div>
              <h2>Task Execution Overview</h2>
              <p className="muted-sm">Live status synchronized directly from MongoDB</p>
            </div>
            <div className="filter-pills">
              {['ALL', 'PENDING', 'COMPLETED'].map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`pill-btn ${filter === item ? 'active' : ''}`}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="empty-state">
              <div className="spinner" />
              <p className="muted">Loading created tasks...</p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state">
              <p className="muted">No tasks found for this filter. Create your first task on the left.</p>
            </div>
          ) : (
            <div className="task-list">
              {filteredTasks.map((task) => (
                <article key={task.id} className="task-item">
                  <div className="task-item-top">
                    <div>
                      <h3>{task.title}</h3>
                      {task.description && <p className="task-desc">{task.description}</p>}
                    </div>
                    <div className="badge-group">
                      <StatusBadge value={task.status} />
                      {task.status === 'PENDING' && (
                        <StatusBadge value={task.eligibleForExecution ? 'ELIGIBLE' : 'BLOCKED'} />
                      )}
                    </div>
                  </div>

                  <div className="task-meta-grid">
                    <div className="meta-chip">
                      <UserCheck size={14} />
                      <span>Executor: <strong>{task.assignedExecutorName || task.assignedExecutorId}</strong></span>
                    </div>
                    <div className="meta-chip">
                      <GitBranch size={14} />
                      {task.dependencyTaskId ? (
                        <span>
                          Depends on: <strong>{task.dependencyTaskTitle || task.dependencyTaskId}</strong> ({task.dependencyStatus})
                        </span>
                      ) : (
                        <span>No dependency</span>
                      )}
                    </div>
                  </div>

                  <div className="task-item-footer">
                    <code className="mono-id">ID: {task.id}</code>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleInspectTask(task)}
                    >
                      <Eye size={14} />
                      Inspect Live Status
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <TaskDetailModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        task={selectedTask}
        dependencyStatus={depStatus}
        executionStatus={execStatus}
        loading={modalLoading}
        error={modalError}
      />
    </div>
  );
}
