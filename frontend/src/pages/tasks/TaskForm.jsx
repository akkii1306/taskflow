import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { taskService } from '../../services/taskService';
import { userService } from '../../services/userService';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';

const TaskForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [existingAttachments, setExistingAttachments] = useState([]);
  const [removeFiles, setRemoveFiles] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm({
    defaultValues: { status: 'todo', priority: 'medium' },
  });

  useEffect(() => {
    if (isAdmin) {
      userService.getUsers().then((res) => setUsers(res.data.data)).catch(() => {});
    }
    if (isEdit) {
      taskService.getTask(id)
        .then((res) => {
          const t = res.data.data;
          reset({
            title: t.title,
            description: t.description || '',
            status: t.status,
            priority: t.priority,
            dueDate: t.dueDate ? t.dueDate.split('T')[0] : '',
            assignedTo: t.assignedTo?._id || '',
          });
          setExistingAttachments(t.attachments || []);
        })
        .catch(() => { toast.error('Failed to load task'); navigate('/tasks'); })
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const toggleRemove = (filename) => {
    setRemoveFiles((prev) =>
      prev.includes(filename) ? prev.filter((f) => f !== filename) : [...prev, filename]
    );
  };

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files);
    const remaining = existingAttachments.filter((a) => !removeFiles.includes(a.filename)).length;
    const allowed = 3 - remaining;
    if (selected.length > allowed) {
      toast.error(`You can only add ${allowed} more file(s)`);
      e.target.value = '';
      return;
    }
    setNewFiles(selected);
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([k, v]) => { if (v !== undefined && v !== '') formData.append(k, v); });
      newFiles.forEach((f) => formData.append('attachments', f));
      if (isEdit && removeFiles.length > 0) formData.append('removeAttachments', JSON.stringify(removeFiles));

      if (isEdit) {
        await taskService.updateTask(id, formData);
        toast.success('Task updated!');
        navigate(`/tasks/${id}`);
      } else {
        const res = await taskService.createTask(formData);
        toast.success('Task created!');
        navigate(`/tasks/${res.data.data._id}`);
      }
    } catch (e) {
      toast.error(e.response?.data?.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  const activeAttachments = existingAttachments.filter((a) => !removeFiles.includes(a.filename));
  const canAddFiles = activeAttachments.length + newFiles.length < 3;
  const formatBytes = (b) => b < 1048576 ? `${(b/1024).toFixed(1)} KB` : `${(b/1048576).toFixed(1)} MB`;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">{isEdit ? 'Edit Task' : 'Create Task'}</h1>
        <p className="text-slate-400 text-sm mt-0.5">{isEdit ? 'Update task details' : 'Fill in the details to create a new task'}</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5">
        {/* Title */}
        <div>
          <label className="label">Title <span className="text-red-400">*</span></label>
          <input className="input" placeholder="Task title" {...register('title', { required: 'Title is required', maxLength: { value: 100, message: 'Max 100 characters' } })} />
          {errors.title && <p className="error-text">{errors.title.message}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="label">Description</label>
          <textarea className="input resize-none" rows={4} placeholder="Describe the task..." {...register('description', { maxLength: { value: 1000, message: 'Max 1000 characters' } })} />
          {errors.description && <p className="error-text">{errors.description.message}</p>}
        </div>

        {/* Status + Priority */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Status</label>
            <select className="input" {...register('status')}>
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="review">Review</option>
              <option value="done">Done</option>
            </select>
          </div>
          <div>
            <label className="label">Priority</label>
            <select className="input" {...register('priority')}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>

        {/* Due Date */}
        <div>
          <label className="label">Due Date</label>
          <input type="date" className="input" {...register('dueDate')} />
        </div>

        {/* Assign to (admin only) */}
        {isAdmin && users.length > 0 && (
          <div>
            <label className="label">Assign To</label>
            <select className="input" {...register('assignedTo')}>
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
              ))}
            </select>
          </div>
        )}

        {/* Existing attachments (edit mode) */}
        {isEdit && existingAttachments.length > 0 && (
          <div>
            <label className="label">Current Attachments</label>
            <div className="space-y-2">
              {existingAttachments.map((att) => {
                const markedForRemoval = removeFiles.includes(att.filename);
                return (
                  <div key={att.filename} className={`flex items-center justify-between p-3 rounded-lg border transition-all ${markedForRemoval ? 'border-red-500/30 bg-red-500/5 opacity-50' : 'border-slate-700 bg-slate-800'}`}>
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-red-400">📄</span>
                      <div className="min-w-0">
                        <p className="text-sm text-slate-200 truncate">{att.originalname}</p>
                        <p className="text-xs text-slate-500">{formatBytes(att.size)}</p>
                      </div>
                    </div>
                    <button type="button" onClick={() => toggleRemove(att.filename)} className={`text-xs px-3 py-1 rounded-lg border transition-all ${markedForRemoval ? 'text-brand-400 border-brand-500/30 bg-brand-500/10' : 'text-red-400 border-red-500/20 hover:bg-red-500/10'}`}>
                      {markedForRemoval ? 'Undo' : 'Remove'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* New attachments */}
        <div>
          <label className="label">
            {isEdit ? 'Add More Attachments' : 'Attachments'}
            <span className="text-slate-500 font-normal ml-2">(PDF only, max 3 total, 10MB each)</span>
          </label>
          {canAddFiles ? (
            <div className="border-2 border-dashed border-slate-700 rounded-lg p-6 text-center hover:border-slate-600 transition-colors">
              <input
                type="file"
                accept=".pdf,application/pdf"
                multiple
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <p className="text-4xl mb-2">📄</p>
                <p className="text-slate-400 text-sm">Click to upload PDF files</p>
                <p className="text-slate-600 text-xs mt-1">{3 - activeAttachments.length} slot(s) remaining</p>
              </label>
              {newFiles.length > 0 && (
                <div className="mt-4 space-y-1">
                  {newFiles.map((f) => (
                    <p key={f.name} className="text-xs text-brand-400">✓ {f.name} ({formatBytes(f.size)})</p>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-500 p-3 bg-slate-800 rounded-lg border border-slate-700">
              Maximum 3 attachments reached. Remove existing ones to add new files.
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={submitting} className="btn-primary flex-1 justify-center py-2.5">
            {submitting ? <><Spinner size="sm" /> {isEdit ? 'Saving...' : 'Creating...'}</> : isEdit ? 'Save Changes' : 'Create Task'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary px-6">Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default TaskForm;
