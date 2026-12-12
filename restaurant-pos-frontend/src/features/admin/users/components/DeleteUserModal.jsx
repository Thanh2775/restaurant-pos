import { AlertTriangle, Trash2 } from 'lucide-react';
import { useDeleteUser } from '../hooks/useUsers';

export default function DeleteUserModal({ isOpen, user, onClose, onNotify }) {
  const { mutate: deleteMutate, isPending } = useDeleteUser();

  if (!isOpen || !user) return null;

  const handleConfirmDelete = () => {
    deleteMutate(user.id, {
      onSuccess: (res) => {
        onNotify?.({
          type: 'success',
          message: res?.message || `Đã xóa người dùng "${user.fullName}".`,
        });
        onClose();
      },
      onError: (err) => {
        const msg = err.response?.data?.message || err.message || 'Không thể xóa người dùng này.';
        onNotify?.({ type: 'error', message: msg });
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200/80 shadow-xl p-6">
        <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mb-4">
          <AlertTriangle className="w-5 h-5" />
        </div>

        <h3 className="text-base font-bold text-slate-900">Xác nhận xóa người dùng</h3>
        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
          Bạn có chắc chắn muốn xóa tài khoản{' '}
          <span className="font-semibold text-slate-800">{user.fullName}</span> ({user.email})? Thao
          tác này sẽ thu hồi quyền truy cập hệ thống của tài khoản.
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200/80 transition cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleConfirmDelete}
            disabled={isPending}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 flex items-center gap-1.5 transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {isPending ? 'Đang xóa...' : 'Xóa tài khoản'}
          </button>
        </div>
      </div>
    </div>
  );
}
