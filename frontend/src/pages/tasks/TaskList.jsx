import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { taskService } from '../../services/taskService';
import { StatusBadge, PriorityBadge } from '../../components/common/Badge';
import ConfirmModal from '../../components/common/ConfirmModal';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';

const TaskList = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ status: '', priority: '', sortBy: 'createdAt', order: 'desc' });
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });
  const [deleting, setDeleting] = useState(false);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10, ...filters };
      if (search) params.search = search;
      const res = await taskService.getTasks(params);
      setTasks(res.data.data);
      setPagination({ total: res.data.total, pages: res.data.pages });
    } catch (e) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [page, filters, search]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleSearch = (e) => { setSearch(e.target.value); setPage(1); };
  const handleFilter = (key, val) => { setFilters((f) => ({ ...f, [key]: val })); setPage(1); };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await taskService.deleteTask(deleteModal.id);
      toast.success('Task deleted');
      setDeleteModal({ open: false, id: null });
      fetchTasks();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Tasks</h1>
          <p className="text-slate-400 text-sm mt-0.5">{pagination.total} tasks total</p>
        </div>
        <Link to="/tasks/new" className="btn-primary">+ New Task</Link>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            className="input lg:col-span-2"
            placeholder="🔍 Search tasks..."
            value={search}
            onChange={handleSearch}
          />
          <select className="input" value={filters.status} onChange={(e) => handleFilter('status', e.target.value)}>
            <option value="">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="review">Review</option>
            <option value="done">Done</option>
          </select>
          <select className="input" value={filters.priority} onChange={(e) => handleFilter('priority', e.target.value)}>
            <option value="">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select className="input" value={`${filters.sortBy}-${filters.order}`} onChange={(e) => {
            const [sortBy, order] = e.target.value.split('-');
            setFilters((f) => ({ ...f, sortBy, order }));
          }}>
            <option value="createdAt-desc">Newest First</option>
            <option value="createdAt-asc">Oldest First</option>
            <option value="dueDate-asc">Due Date ↑</option>
            <option value="dueDate-desc">Due Date ↓</option>
          </select>
        </div>
        {(filters.status || filters.priority || search) && (
          <button
            onClick={() => { setFilters({ status: '', priority: '', sortBy: 'createdAt', order: 'desc' }); setSearch(''); setPage(1); }}
            className="mt-3 text-sm text-brand-400 hover:text-brand-300"
          >
            Clear filters ×
          </button>
        )}
      </div>

      {/* Task table */}
      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : tasks.length === 0 ? (
        <div className="card text-center py-16 text-slate-500">
          <p className="text-4xl mb-3">🔍</p>
          <p className="font-medium text-slate-400">No tasks found</p>
          <p className="text-sm mt-1">Try adjusting your filters or create a new task</p>
          <Link to="/tasks/new" className="btn-primary inline-flex mt-4">+ New Task</Link>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800 text-left">
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Task</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Status</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Priority</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden lg:table-cell">Assigned</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden lg:table-cell">Due Date</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {tasks.map((task) => {
                  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
                  return (
                    <tr key={task._id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-6 py-4">
                        <Link to={`/tasks/${task._id}`} className="font-medium text-slate-200 hover:text-brand-400 transition-colors line-clamp-1 block max-w-xs">
                          {task.title}
                        </Link>
                        {task.description && <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{task.description}</p>}
                        {/* Mobile badges */}
                        <div className="flex gap-2 mt-1.5 md:hidden">
                          <StatusBadge status={task.status} /><PriorityBadge priority={task.priority} />
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell"><StatusBadge status={task.status} /></td>
                      <td className="px-6 py-4 hidden md:table-cell"><PriorityBadge priority={task.priority} /></td>
                      <td className="px-6 py-4 hidden lg:table-cell text-sm text-slate-400">
                        {task.assignedTo?.name || <span className="text-slate-600">Unassigned</span>}
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell text-sm">
                        {task.dueDate ? (
                          <span className={isOverdue ? 'text-red-400 font-medium' : 'text-slate-400'}>
                            {isOverdue && '⚠ '}{new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        ) : <span className="text-slate-600">—</span>}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => navigate(`/tasks/${task._id}/edit`)} className="p-1.5 rounded-lg text-slate-400 hover:text-brand-400 hover:bg-brand-500/10 transition-all" title="Edit">
                            ✏️
                          </button>
                          <button onClick={() => setDeleteModal({ open: true, id: task._id })} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all" title="Delete">
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800">
              <p className="text-sm text-slate-500">Page {page} of {pagination.pages}</p>
              <div className="flex gap-2">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary px-3 py-1.5 text-sm disabled:opacity-40">← Prev</button>
                <button onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))} disabled={page === pagination.pages} className="btn-secondary px-3 py-1.5 text-sm disabled:opacity-40">Next →</button>
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, id: null })}
        onConfirm={handleDelete}
        title="Delete Task"
        message="Are you sure you want to delete this task? This action cannot be undone."
        loading={deleting}
      />
    </div>
  );
};

export default TaskList;
