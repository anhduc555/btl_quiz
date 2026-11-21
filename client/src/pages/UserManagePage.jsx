import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import LoadingState from '../components/ui/LoadingState';
import PageHeader from '../components/ui/PageHeader';
import './UserManagePage.css';

const formatDate = (value) => {
  if (!value) return '—';

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' }).format(date);
};

export default function UserManagePage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState('');
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [message, setMessage] = useState('');

  const fetchUsers = useCallback(async () => {
    const { data } = await api.get('/users');
    return Array.isArray(data.items) ? data.items : [];
  }, []);

  const handleRetry = () => {
    setLoading(true);
    setError('');

    fetchUsers()
      .then(setUsers)
      .catch((err) => {
        setError(err.response?.data?.message || 'Không tải được danh sách người dùng.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let cancelled = false;

    fetchUsers()
      .then((items) => {
        if (!cancelled) setUsers(items);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Không tải được danh sách người dùng.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [fetchUsers]);

  const handleDelete = async (targetUser) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa tài khoản ${targetUser.email}? Thao tác này không thể hoàn tác.`
    );

    if (!confirmed) return;

    setDeletingId(targetUser.id);
    setActionError('');
    setMessage('');

    try {
      await api.delete(`/users/${targetUser.id}`);
      setUsers((currentUsers) =>
        currentUsers.filter((item) => item.id !== targetUser.id)
      );
      setMessage(`Đã xóa tài khoản ${targetUser.email}.`);
    } catch (err) {
      // Lỗi khi xóa chỉ báo trên trang, không che mất danh sách đang hiển thị.
      setActionError(err.response?.data?.message || 'Không xóa được người dùng.');
    } finally {
      setDeletingId('');
    }
  };

  return (
    <section className='user-manage' aria-labelledby='user-manage-title'>
      <PageHeader
        id='user-manage-title'
        eyebrow='Khu vực giảng viên'
        title='Quản lý người dùng'
        description='Xem tài khoản đã đăng ký và xóa tài khoản không còn sử dụng.'
        actions={(
          <span className='user-manage__count' aria-live='polite'>
            <strong>{loading ? '…' : users.length}</strong>
            <span>tài khoản</span>
          </span>
        )}
      />

      {message && <p className='user-manage__notice' role='status'>{message}</p>}
      {actionError && (
        <div className='rounded-md border border-danger bg-danger-soft px-4 py-3'>
          <ErrorState layout='inline' title={null} message={actionError} />
        </div>
      )}

      <div className='user-manage__panel'>
        {loading ? (
          <LoadingState label='Đang tải danh sách người dùng…' />
        ) : error ? (
          <ErrorState message={error} onRetry={handleRetry} />
        ) : users.length === 0 ? (
          <EmptyState title='Chưa có người dùng' message='Tài khoản đã đăng ký sẽ xuất hiện ở đây.' />
        ) : (
          <div className='user-manage__table-wrap'>
            <table className='user-manage__table'>
              <thead>
                <tr>
                  <th scope='col'>Họ tên</th>
                  <th scope='col'>Email</th>
                  <th scope='col'>Vai trò</th>
                  <th scope='col'>Ngày tạo</th>
                  <th scope='col'><span className='user-manage__sr-only'>Thao tác</span></th>
                </tr>
              </thead>
              <tbody>
                {users.map((item) => {
                  const isCurrentUser = item.id === currentUser?.id;

                  return (
                    <tr key={item.id}>
                      <td data-label='Họ tên'>
                        <span className='user-manage__name'>{item.name}</span>
                        {isCurrentUser && <Badge className='ml-2 bg-brand-soft text-brand'>Bạn</Badge>}
                      </td>
                      <td data-label='Email'>{item.email}</td>
                      <td data-label='Vai trò'>
                        <Badge className={item.role === 'teacher' ? 'bg-brand-soft text-brand' : 'bg-success-soft text-success'}>
                          {item.role === 'teacher' ? 'Giảng viên' : 'Sinh viên'}
                        </Badge>
                      </td>
                      <td data-label='Ngày tạo'>{formatDate(item.createdAt)}</td>
                      <td data-label='Thao tác' className='user-manage__action-cell'>
                        <Button
                          size='sm'
                          variant='danger'
                          type='button'
                          disabled={isCurrentUser || Boolean(deletingId && deletingId !== item.id)}
                          loading={deletingId === item.id}
                          loadingText='Đang xóa…'
                          title={isCurrentUser ? 'Bạn không thể tự xóa tài khoản của mình' : undefined}
                          onClick={() => handleDelete(item)}
                        >
                          Xóa
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
