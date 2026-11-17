import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { styles } from '../components/teacher/styles';
import { Badge, Notice, PageHeader, StateBox } from '../components/teacher/ui';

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

  const roleBadge = (item) => (
    <Badge tone={item.role === 'teacher' ? 'teacher' : 'student'}>
      {item.role === 'teacher' ? 'Giảng viên' : 'Sinh viên'}
    </Badge>
  );

  const deleteButton = (item, isCurrentUser) => (
    <button
      className={`${styles.btnDanger} ${styles.btnSmall}`}
      type='button'
      disabled={isCurrentUser || deletingId === item.id}
      title={isCurrentUser ? 'Bạn không thể tự xóa tài khoản của mình' : undefined}
      onClick={() => handleDelete(item)}
    >
      {deletingId === item.id ? 'Đang xóa…' : 'Xóa'}
    </button>
  );

  return (
    <section className={styles.page} aria-labelledby='user-manage-title'>
      <PageHeader
        title={<span id='user-manage-title'>Quản lý người dùng</span>}
        description='Xem tài khoản đã đăng ký và xóa tài khoản không còn sử dụng.'
        actions={
          <p className='m-0 rounded-lg border border-[#dcdcda] bg-white px-4 py-2 text-sm text-[#5b5c63]' aria-live='polite'>
            <strong className='text-base text-[#202127]'>{loading ? '…' : users.length}</strong> tài khoản
          </p>
        }
      />

      {error && (
        <Notice onAction={loading ? undefined : handleRetry}>{error}</Notice>
      )}
      {message && (
        <Notice tone='success' onDismiss={() => setMessage('')}>
          {message}
        </Notice>
      )}

      <div className={`${styles.card} overflow-hidden`}>
        {loading ? (
          <StateBox role='status'>Đang tải danh sách người dùng…</StateBox>
        ) : users.length === 0 ? (
          <StateBox>
            {error ? 'Chưa thể hiển thị danh sách người dùng.' : 'Chưa có người dùng nào.'}
          </StateBox>
        ) : (
          <>
            <div className='hidden overflow-x-auto md:block'>
              <table className='w-full border-collapse text-left text-sm'>
                <thead className='border-b border-[#dcdcda] bg-[#f7f7f6]'>
                  <tr>
                    <th className={styles.th} scope='col'>Họ tên</th>
                    <th className={styles.th} scope='col'>Email</th>
                    <th className={styles.th} scope='col'>Vai trò</th>
                    <th className={styles.th} scope='col'>Ngày tạo</th>
                    <th className={`${styles.th} text-right`} scope='col'>Thao tác</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-[#ececea]'>
                  {users.map((item) => {
                    const isCurrentUser = item.id === currentUser?.id;
                    return (
                      <tr key={item.id} className='align-middle hover:bg-[#fafaf9]'>
                        <td className='max-w-[14rem] break-words px-4 py-3 font-semibold'>
                          {item.name}
                          {isCurrentUser && (
                            <span className='ml-2 rounded-full bg-[#f6e4e8] px-2 py-0.5 text-xs font-semibold text-[#7d182b]'>
                              Bạn
                            </span>
                          )}
                        </td>
                        <td className='max-w-[16rem] break-all px-4 py-3 text-[#3a3b42]'>{item.email}</td>
                        <td className='px-4 py-3'>{roleBadge(item)}</td>
                        <td className='whitespace-nowrap px-4 py-3 text-[#3a3b42]'>{formatDate(item.createdAt)}</td>
                        <td className='px-4 py-3 text-right'>{deleteButton(item, isCurrentUser)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <ul className='m-0 list-none space-y-3 p-3 md:hidden'>
              {users.map((item) => {
                const isCurrentUser = item.id === currentUser?.id;
                return (
                  <li key={item.id} className='rounded-lg border border-[#dcdcda] p-4'>
                    <div className='flex items-start justify-between gap-3'>
                      <p className='m-0 break-words font-semibold text-[#202127]'>
                        {item.name}
                        {isCurrentUser && (
                          <span className='ml-2 rounded-full bg-[#f6e4e8] px-2 py-0.5 text-xs font-semibold text-[#7d182b]'>
                            Bạn
                          </span>
                        )}
                      </p>
                      {roleBadge(item)}
                    </div>
                    <p className={`mt-1 break-all ${styles.muted}`}>{item.email}</p>
                    <p className={`mt-1 ${styles.muted}`}>Ngày tạo: {formatDate(item.createdAt)}</p>
                    <div className='mt-3'>{deleteButton(item, isCurrentUser)}</div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
