import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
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
    setError('');
    setMessage('');

    try {
      await api.delete(`/users/${targetUser.id}`);
      setUsers((currentUsers) =>
        currentUsers.filter((item) => item.id !== targetUser.id)
      );
      setMessage(`Đã xóa tài khoản ${targetUser.email}.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Không xóa được người dùng.');
    } finally {
      setDeletingId('');
    }
  };

  return (
    <section className='user-manage' aria-labelledby='user-manage-title'>
      <div className='user-manage__heading'>
        <div>
          <p className='user-manage__eyebrow'>Khu vực giảng viên</p>
          <h1 id='user-manage-title'>Quản lý người dùng</h1>
          <p className='user-manage__description'>
            Xem tài khoản đã đăng ký và xóa tài khoản không còn sử dụng.
          </p>
        </div>
        <div className='user-manage__count' aria-live='polite'>
          <strong>{loading ? '…' : users.length}</strong>
          <span>tài khoản</span>
        </div>
      </div>

      {error && (
        <div className='user-manage__notice user-manage__notice--error' role='alert'>
          <span>{error}</span>
          {!loading && (
            <button className='user-manage__text-button' type='button' onClick={handleRetry}>
              Thử lại
            </button>
          )}
        </div>
      )}

      {message && (
        <p className='user-manage__notice user-manage__notice--success' role='status'>
          {message}
        </p>
      )}

      <div className='user-manage__panel'>
        {loading ? (
          <p className='user-manage__state' role='status'>Đang tải danh sách người dùng…</p>
        ) : users.length === 0 ? (
          <p className='user-manage__state'>Chưa có người dùng nào.</p>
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
                        {isCurrentUser && <span className='user-manage__you'>Bạn</span>}
                      </td>
                      <td data-label='Email'>{item.email}</td>
                      <td data-label='Vai trò'>
                        <span className={`user-manage__role user-manage__role--${item.role}`}>
                          {item.role === 'teacher' ? 'Giảng viên' : 'Sinh viên'}
                        </span>
                      </td>
                      <td data-label='Ngày tạo'>{formatDate(item.createdAt)}</td>
                      <td data-label='Thao tác' className='user-manage__action-cell'>
                        <button
                          className='user-manage__delete'
                          type='button'
                          disabled={isCurrentUser || deletingId === item.id}
                          title={isCurrentUser ? 'Bạn không thể tự xóa tài khoản của mình' : undefined}
                          onClick={() => handleDelete(item)}
                        >
                          {deletingId === item.id ? 'Đang xóa…' : 'Xóa'}
                        </button>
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
