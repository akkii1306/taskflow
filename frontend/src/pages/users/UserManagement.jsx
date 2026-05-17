import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { userService } from '../../services/userService';
import ConfirmModal from '../../components/common/ConfirmModal';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';

const RoleBadge = ({ role }) => (
  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${role === 'admin' ? 'bg-brand-500/15 text-brand-400 border-brand-500/30' : 'bg-slate-700/60 text-slate-400 border-slate-600'}`}>
    {role}
  </span>
);

const UserModal = ({ isOpen, onClose, onSave, editUser }) => {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  useEffect(() => {
    if (editUser) {
      reset({ name: editUser.name, email: editUser.email, role: editUser.role, password: '' });
    } else {
      reset({ name: '', email: '', role: 'user', password: '' });
    }
  }, [editUser, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-slate-900 border border-slate-700 rounded-xl p-6 w-full max-w-md shadow-2xl animate-slide-in">
        <h3 className="text-lg font-semibold text-slate-100 mb-5">{editUser ? 'Edit User' : 'Create User'}</h3>
        <form onSubmit={handleSubmit(onSave)} className="space-y-4">
          <div>
            <label className="label">Name</label>
            <input className="input" placeholder="Full name" {...register('name', { required: 'Name is required' })} />
            {errors.name && <p className="error-text">{errors.name.message}</p>}
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input" placeholder="Email address" {...register('email', { required: 'Email is required' })} />
            {errors.email && <p className="error-text">{errors.email.message}</p>}
          </div>
          <div>
            <label className="label">{editUser ? 'New Password (leave blank to keep)' : 'Password'}</label>
            <input
              type="password"
              className="input"
              placeholder={editUser ? 'Leave blank to keep current' : 'Min 6 characters'}
              {...register('password', {
                ...(!editUser && { required: 'Password is required' }),
                minLength: { value: 6, message: 'Min 6 characters' },
                validate: (v) => !v || v.length >= 6 || 'Min 6 characters',
              })}
            />
            {errors.password && <p className="error-text">{errors.password.message}</p>}
          </div>
          <div>
            <label className="label">Role</label>
            <select className="input" {...register('role')}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={isSubmitting} className="btn-primary flex-1 justify-center">
              {isSubmitting ? <><Spinner size="sm" /> Saving...</> : editUser ? 'Save Changes' : 'Create User'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary px-6">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const UserManagement = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, editUser: null });
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await userService.getUsers();
      setUsers(res.data.data);
    } catch (e) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleSave = async (data) => {
    try {
      const payload = { name: data.name, email: data.email, role: data.role };
      if (data.password) payload.password = data.password;

      if (modal.editUser) {
        await userService.updateUser(modal.editUser._id, payload);
        toast.success('User updated');
      } else {
        if (!data.password) return toast.error('Password required for new user');
        await userService.createUser({ ...payload, password: data.password });
        toast.success('User created');
      }
      setModal({ open: false, editUser: null });
      fetchUsers();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Save failed');
      throw e;
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await userService.deleteUser(deleteModal.id);
      toast.success('User deleted');
      setDeleteModal({ open: false, id: null });
      fetchUsers();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">User Management</h1>
          <p className="text-slate-400 text-sm mt-0.5">{users.length} users total</p>
        </div>
        <button onClick={() => setModal({ open: true, editUser: null })} className="btn-primary">+ Add User</button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">User</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:table-cell">Role</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Joined</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-brand-500/20 border border-brand-500/30 flex items-center justify-center text-brand-400 font-semibold text-sm flex-shrink-0">
                          {u.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-slate-200">
                            {u.name}
                            {u._id === currentUser?.id && <span className="ml-2 text-xs text-brand-400">(you)</span>}
                          </p>
                          <p className="text-sm text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell"><RoleBadge role={u.role} /></td>
                    <td className="px-6 py-4 hidden md:table-cell text-sm text-slate-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setModal({ open: true, editUser: u })} className="p-1.5 rounded-lg text-slate-400 hover:text-brand-400 hover:bg-brand-500/10 transition-all">✏️</button>
                        {u._id !== currentUser?.id && (
                          <button onClick={() => setDeleteModal({ open: true, id: u._id })} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all">🗑️</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <UserModal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, editUser: null })}
        onSave={handleSave}
        editUser={modal.editUser}
      />
      <ConfirmModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, id: null })}
        onConfirm={handleDelete}
        title="Delete User"
        message="Are you sure you want to delete this user? This action cannot be undone."
        loading={deleting}
      />
    </div>
  );
};

export default UserManagement;
