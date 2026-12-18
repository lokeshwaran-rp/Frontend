import { X, CheckCircle2, Lock, Clock, GitBranch } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function TaskDetailModal({ isOpen, onClose, task, dependencyStatus, executionStatus, loading, error }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>Live MongoDB Task Inspection</h3>
            <p className="muted-sm">Real-time dependency and execution state</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {loading ? (
          <div className="modal-loading">
            <div className="spinner" />
            <p className="muted">Querying MongoDB status...</p>
          </div>
        ) : error ? (
          <div className="alert alert-error">{error}</div>
        ) : (
          <div className="modal-body">
            <div className="detail-section">
              <div className="detail-row">
                <span className="detail-label">Task</span>
                <strong>{executionStatus?.taskTitle || task?.title}</strong>
              </div>
              <div className="detail-row">
                <span className="detail-label">Task ID</span>
                <code className="mono-id">{executionStatus?.taskId || task?.id}</code>
              </div>
              <div className="detail-row">
                <span className="detail-label">Current Status</span>
                <StatusBadge value={executionStatus?.status || task?.status} />
              </div>
              <div className="detail-row">
                <span className="detail-label">Eligibility</span>
                {executionStatus?.status === 'COMPLETED' ? (
                  <span className="inline-status ok"><CheckCircle2 size={15} /> Completed</span>
                ) : executionStatus?.eligibleForExecution ? (
                  <span className="inline-status ok"><Clock size={15} /> Eligible for execution</span>
                ) : (
                  <span className="inline-status blocked"><Lock size={15} /> Blocked by dependency</span>
                )}
              </div>
            </div>

            <div className="detail-section">
              <h4 className="section-mini-title">
                <GitBranch size={15} /> Dependency Check
              </h4>
              {dependencyStatus?.hasDependency ? (
                <>
                  <div className="detail-row">
                    <span className="detail-label">Depends On</span>
                    <span>{dependencyStatus.dependencyTaskTitle}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Dependency ID</span>
                    <code className="mono-id">{dependencyStatus.dependencyTaskId}</code>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Dependency Status</span>
                    <StatusBadge value={dependencyStatus.dependencyStatus} />
                  </div>
                  <div className={`alert ${dependencyStatus.dependencyCompleted ? 'alert-success' : 'alert-warning'}`}>
                    {dependencyStatus.message}
                  </div>
                </>
              ) : (
                <div className="alert alert-info">
                  {dependencyStatus?.message || 'No dependency task configured. Eligible immediately.'}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
