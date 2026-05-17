const statusConfig = {
  'todo': { label: 'To Do', cls: 'bg-slate-700/60 text-slate-300 border-slate-600' },
  'in-progress': { label: 'In Progress', cls: 'bg-blue-500/15 text-blue-400 border-blue-500/30' },
  'review': { label: 'Review', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
  'done': { label: 'Done', cls: 'bg-brand-500/15 text-brand-400 border-brand-500/30' },
};

const priorityConfig = {
  'low': { label: 'Low', cls: 'bg-slate-700/60 text-slate-400 border-slate-600' },
  'medium': { label: 'Medium', cls: 'bg-blue-500/15 text-blue-400 border-blue-500/30' },
  'high': { label: 'High', cls: 'bg-orange-500/15 text-orange-400 border-orange-500/30' },
  'urgent': { label: 'Urgent', cls: 'bg-red-500/15 text-red-400 border-red-500/30' },
};

export const StatusBadge = ({ status }) => {
  const config = statusConfig[status] || statusConfig['todo'];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.cls}`}>
      {config.label}
    </span>
  );
};

export const PriorityBadge = ({ priority }) => {
  const config = priorityConfig[priority] || priorityConfig['medium'];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.cls}`}>
      {config.label}
    </span>
  );
};
