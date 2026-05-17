import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { taskService } from '../../services/taskService';
import { useAuth } from '../../hooks/useAuth';
import { StatusBadge, PriorityBadge } from '../../components/common/Badge';
import Spinner from '../../components/common/Spinner';

const StatCard = ({ label, value, icon, color }) => (
  <div className="card flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>{icon}</div>
    <div>
      <p className="text-2xl font-bold text-slate-100">{value}</p>
      <p className="text-sm text-slate-400">{label}</p>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, todo: 0, inProgress: 0, done: 0, urgent: 0 });
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await taskService.getTasks({ limit: 100 });
        const tasks = res.data.data;
        setStats({
          total: res.data.total,
          todo: tasks.filter((t) => t.status === 'todo').length,
          inProgress: tasks.filter((t) => t.status === 'in-progress').length,
          done: tasks.filter((t) => t.status === 'done').length,
          urgent: tasks.filter((t) => t.priority === 'urgent').length,
        });
        setRecentTasks(tasks.slice(0, 5));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Dashboard</h1>
          <p className="text-slate-400 mt-0.5">Welcome back, {user?.name} 👋</p>
        </div>
        <Link to="/tasks/new" className="btn-primary">
          <span>+</span> New Task
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Tasks" value={stats.total} icon="📋" color="bg-slate-800" />
        <StatCard label="In Progress" value={stats.inProgress} icon="⚡" color="bg-blue-500/15" />
        <StatCard label="Completed" value={stats.done} icon="✅" color="bg-brand-500/15" />
        <StatCard label="Urgent" value={stats.urgent} icon="🔴" color="bg-red-500/15" />
      </div>

      {/* Progress bar */}
      {stats.total > 0 && (
        <div className="card">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-semibold text-slate-200">Overall Progress</h2>
            <span className="text-sm text-slate-400 font-mono">{Math.round((stats.done / stats.total) * 100)}%</span>
          </div>
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-brand-600 to-brand-400 rounded-full transition-all duration-1000"
              style={{ width: `${(stats.done / stats.total) * 100}%` }}
            />
          </div>
          <div className="flex gap-6 mt-4 text-sm text-slate-400">
            <span><span className="text-slate-300 font-medium">{stats.todo}</span> To Do</span>
            <span><span className="text-slate-300 font-medium">{stats.inProgress}</span> In Progress</span>
            <span><span className="text-slate-300 font-medium">{stats.done}</span> Done</span>
          </div>
        </div>
      )}

      {/* Recent tasks */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-slate-200">Recent Tasks</h2>
          <Link to="/tasks" className="text-brand-400 hover:text-brand-300 text-sm transition-colors">View all →</Link>
        </div>
        {recentTasks.length === 0 ? (
          <div className="text-center py-10 text-slate-500">
            <p className="text-4xl mb-3">📭</p>
            <p>No tasks yet. Create your first task!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentTasks.map((task) => (
              <Link
                key={task._id}
                to={`/tasks/${task._id}`}
                className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-all duration-200"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-200 truncate">{task.title}</p>
                  {task.dueDate && (
                    <p className="text-xs text-slate-500 mt-0.5">
                      Due {new Date(task.dueDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                  <PriorityBadge priority={task.priority} />
                  <StatusBadge status={task.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
