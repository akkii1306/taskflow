import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { taskService } from '../../services/taskService';
import { StatusBadge, PriorityBadge } from '../../components/common/Badge';
import ConfirmModal from '../../components/common/ConfirmModal';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';

const TaskDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    taskService.getTask(id)
      .then((res) => setTask(res.data.data))
      .catch(() => { toast.error('Task not found'); navigate('/tasks'); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await taskService.deleteTask(id);
      toast.success('Task deleted');
      navigate('/tasks');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Delete failed');
      setDeleting(false);
    }
  };

  const canEdit = isAdmin || task?.createdBy?._id === user?.id;

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!task) return null;

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
  const formatBytes = (b) => b < 1024 ? `${b} B` : b < 1048576 ? `${(b/1024).toFixed(1)} KB` : `${(b/1048576).toFixed(1)} MB`;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Back + actions */}
      <div className="flex items-center justify-between">
        <Link to="/tasks" className="text-slate-400 hover:text-slate-200 flex items-center gap-2 text-sm transition-colors">
          ← Back to Tasks
        </Link>
        {canEdit && (
          <div className="flex gap-2">
            <Link to={`/tasks/${id}/edit`} className="btn-secondary px-3 py-2 text-sm">✏️ Edit</Link>
            <button onClick={() => setDeleteModal(true)} className="btn-danger px-3 py-2 text-sm">🗑️ Delete</button>
          </div>
        )}
      </div>

      {/* Main card */}
      <div className="card space-y-6">
        <div>
          <div className="flex flex-wrap items-start gap-3 mb-3">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
            {isOverdue && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-500/15 text-red-400 border border-red-500/30">
                ⚠ Overdue
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-slate-100">{task.title}</h1>
          {task.description && <p className="text-slate-400 mt-3 leading-relaxed">{task.description}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800">
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Assigned To</p>
            <p className="text-slate-200 font-medium">{task.assignedTo?.name || 'Unassigned'}</p>
            {task.assignedTo?.email && <p className="text-xs text-slate-500 mt-0.5">{task.assignedTo.email}</p>}
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Created By</p>
            <p className="text-slate-200 font-medium">{task.createdBy?.name || 'Unknown'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Due Date</p>
            <p className={`font-medium ${isOverdue ? 'text-red-400' : 'text-slate-200'}`}>
              {task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'No due date'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm text-slate-500 pt-4 border-t border-slate-800">
          <p>Created: {new Date(task.createdAt).toLocaleDateString()}</p>
          <p>Updated: {new Date(task.updatedAt).toLocaleDateString()}</p>
        </div>
      </div>

      {/* Attachments */}
      {task.attachments?.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-slate-200 mb-4">📎 Attachments ({task.attachments.length}/3)</h2>
          <div className="space-y-2">
            {task.attachments.map((att) => (
              <div key={att.filename} className="flex items-center justify-between p-3 rounded-lg bg-slate-800 border border-slate-700">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 bg-red-500/15 rounded-lg flex items-center justify-center text-red-400 flex-shrink-0">
                    📄
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-200 truncate">{att.originalname}</p>
                    <p className="text-xs text-slate-500">{formatBytes(att.size)} · {new Date(att.uploadedAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <a
                  href={`/uploads/${att.filename}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-shrink-0 ml-4 px-3 py-1.5 text-xs font-medium text-brand-400 hover:text-brand-300 bg-brand-500/10 hover:bg-brand-500/20 rounded-lg border border-brand-500/20 transition-all"
                >
                  View / Download
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={deleteModal}
        onClose={() => setDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Task"
        message="Are you sure you want to delete this task? All attachments will also be removed."
        loading={deleting}
      />
    </div>
  );
};

export default TaskDetail;
