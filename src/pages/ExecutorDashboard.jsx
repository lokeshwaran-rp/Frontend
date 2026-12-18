import { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle2,
  Clock,
  Lock,
  Play,
  RefreshCw,
  GitBranch,
  Eye,
  AlertTriangle,
  ListTodo
} from 'lucide-react';
import {
  completeTask,
  fetchDependencyStatus,
  fetchExecutionStatus,
  fetchMyTasks
} from '../api/taskApi';
import { extractErrorMessage } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import TaskDetailModal from '../components/TaskDetailModal';

export default function ExecutorDashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  const [depStatus, setDepStatus] = useState(null);
  const [execStatus, setExecStatus] = useState(null);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchMyTasks();
      setTasks(list);
    } catch (err) {
      setFeedback({ type: 'error', message: extractErrorMessage(err, 'Failed to load assigned tasks') });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleComplete = async (task) => {
    setFeedback(null);
    setProcessingId(task.id);
    try {
      const res = await completeTask(task.id);
      setFeedback({
        type: 'success',
        message: `Task "${task.title}" marked COMPLETED in MongoDB. Downstream dependent tasks are now unlocked.`
      });
      await loadTasks();
      return res;
    } catch (err) {
      const status = err?.response?.status;
      const msg = extractErrorMessage(err, 'Unable to complete task');
      setFeedback({
        type: status === 409 ? 'conflict' : 'error',
        message: status === 409 ? `Backend Rejected (409 Conflict): ${msg}` : msg
      });
    } finally {
      setProcessingId('');
    }
  };

  const handleCheckDependency = async (task) => {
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
      setModalError(extractErrorMessage(err, 'Failed to inspect dependency status'));
    } finally {
      setModalLoading(false);
    }
  };

  const completedCount = tasks.filter((t) => t.status === 'COMPLETED').length;
  const readyCount = tasks.filter((t) => t.status === 'PENDING' && t.eligibleForExecution).length;
  const blockedCount = tasks.filter((t) => t.status === 'PENDING' && !t.eligibleForExecution).length;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Executor Workspace</h1>
          <p className="muted">Verify dependency completion and execute your assigned tasks. Blocked tasks are strictly enforced by the backend.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={loadTasks} disabled={loading}>
          <RefreshCw size={16} className={loading ? 'spin' : ''} />
          Refresh State
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue"><ListTodo size={20} /></div>
          <div>
            <span className="stat-label">Assigned to Me</span>
            <strong className="stat-value">{tasks.length}</strong>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber"><Clock size={20} /></div>
          <div>
            <span className="stat-label">Ready to Execute</span>
            <strong className="stat-value">{readyCount}</strong>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red"><Lock size={20} /></div>
          <div>
            <span className="stat-label">Blocked</span>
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
        <div
          className={`alert ${
            feedback.type === 'success'
              ? 'alert-success'
              : feedback.type === 'conflict'
                ? 'alert-warning'
                : 'alert-error'
          }`}
        >
          {feedback.type === 'conflict' && <AlertTriangle size={16} />}
          <span>{feedback.message}</span>
        </div>
      )}

      <section className="card">
        <div className="card-header">
          <h2>Assigned Tasks &amp; Dependency Status</h2>
          <p className="muted-sm">
            Tasks depending on an incomplete prerequisite cannot be executed until the dependency reaches <code>COMPLETED</code>.
          </p>
        </div>

        {loading ? (
          <div className="empty-state">
            <div className="spinner" />
            <p className="muted">Fetching your assigned tasks from MongoDB...</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <p className="muted">No tasks are currently assigned to you. Ask a CREATOR to assign tasks to your account.</p>
          </div>
        ) : (
          <div className="task-list">
            {tasks.map((task) => {
              const isCompleted = task.status === 'COMPLETED';
              const isBlocked = !isCompleted && !task.eligibleForExecution;
              const isBusy = processingId === task.id;

              return (
                <article key={task.id} className={`task-item ${isBlocked ? 'task-blocked' : ''}`}>
                  <div className="task-item-top">
                    <div>
                      <h3>{task.title}</h3>
                      {task.description && <p className="task-desc">{task.description}</p>}
                    </div>
                    <div className="badge-group">
                      <StatusBadge value={task.status} />
                      {!isCompleted && (
                        <StatusBadge value={task.eligibleForExecution ? 'ELIGIBLE' : 'BLOCKED'} />
                      )}
                    </div>
                  </div>

                  <div className="dependency-box">
                    <GitBranch size={16} />
                    {task.dependencyTaskId ? (
                      <div className="dependency-info">
                        <span>
                          Prerequisite Task: <strong>{task.dependencyTaskTitle || task.dependencyTaskId}</strong>
                        </span>
                        <StatusBadge value={task.dependencyStatus} />
                      </div>
                    ) : (
                      <span>No dependency — eligible immediately</span>
                    )}
                  </div>

                  <div className="task-item-footer">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleCheckDependency(task)}
                    >
                      <Eye size={14} />
                      View Dependency Status
                    </button>

                    {!isCompleted ? (
                      <button
                        type="button"
                        className={`btn btn-sm ${isBlocked ? 'btn-outline-danger' : 'btn-primary'}`}
                        disabled={isBusy}
                        onClick={() => handleComplete(task)}
                        title={
                          isBlocked
                            ? 'Dependency is still PENDING. Clicking tests backend 409 Conflict enforcement.'
                            : 'Mark this task as COMPLETED'
                        }
                      >
                        {isBlocked ? <Lock size={14} /> : <Play size={14} />}
                        {isBusy
                          ? 'Executing...'
                          : isBlocked
                            ? 'Attempt Execution (Blocked)'
                            : 'Complete Task'}
                      </button>
                    ) : (
                      <span className="inline-status ok">
                        <CheckCircle2 size={15} /> Executed
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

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
