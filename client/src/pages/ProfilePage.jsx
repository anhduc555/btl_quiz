import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import PageHeader from '../components/ui/PageHeader';

function Notice({ children, tone = 'danger' }) {
  const styles = tone === 'success'
    ? 'border-success/30 bg-success-soft text-success'
    : 'border-danger/30 bg-danger-soft text-danger';

  return (
    <p className={`rounded-md border px-3 py-2 text-ui-caption ${styles}`} role={tone === 'success' ? 'status' : 'alert'}>
      {children}
    </p>
  );
}

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [profileError, setProfileError] = useState('');
  const [profileMessage, setProfileMessage] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setProfileError('');
    setProfileMessage('');
    setProfileLoading(true);

    try {
      const { data } = await api.put('/users/me', { name: name.trim() });
      updateUser(data);
      setName(data.name || name.trim());
      setProfileMessage('Đã cập nhật họ tên.');
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Không cập nhật được hồ sơ. Vui lòng thử lại.');
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setPasswordError('');
    setPasswordMessage('');

    if (newPassword !== confirmPassword) {
      setPasswordError('Mật khẩu mới nhập lại không khớp.');
      return;
    }

    setPasswordLoading(true);
    try {
      const { data } = await api.put('/users/me/password', { oldPassword, newPassword });
      setPasswordMessage(data.message || 'Đã đổi mật khẩu.');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Không đổi được mật khẩu. Vui lòng thử lại.');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className='mx-auto max-w-3xl'>
      <PageHeader
        eyebrow='Tài khoản'
        title='Hồ sơ cá nhân'
        description='Cập nhật thông tin cá nhân và bảo vệ tài khoản của bạn.'
      />

      <div className='grid gap-6'>
        <section className='rounded-lg border border-line-soft bg-surface p-5 shadow-card sm:p-6' aria-labelledby='profile-info-title'>
          <h2 id='profile-info-title' className='mb-4 text-ui-title-sm font-bold text-ink'>Thông tin tài khoản</h2>
          <dl className='mb-5 grid gap-3 rounded-md bg-page p-4 text-ui-body sm:grid-cols-2'>
            <div>
              <dt className='text-ui-caption text-ink-muted'>Email</dt>
              <dd className='break-all font-medium text-ink'>{user?.email || '—'}</dd>
            </div>
            <div>
              <dt className='text-ui-caption text-ink-muted'>Vai trò</dt>
              <dd className='font-medium text-ink'>{user?.role === 'teacher' ? 'Giảng viên' : 'Học sinh'}</dd>
            </div>
          </dl>

          <form onSubmit={handleProfileSubmit} className='grid gap-4'>
            {profileError && <Notice>{profileError}</Notice>}
            {profileMessage && <Notice tone='success'>{profileMessage}</Notice>}
            <Input label='Họ và tên' autoComplete='name' value={name} onChange={(event) => setName(event.target.value)} required />
            <div>
              <Button type='submit' loading={profileLoading} loadingText='Đang lưu...'>Lưu thay đổi</Button>
            </div>
          </form>
        </section>

        <section className='rounded-lg border border-line-soft bg-surface p-5 shadow-card sm:p-6' aria-labelledby='change-password-title'>
          <h2 id='change-password-title' className='mb-4 text-ui-title-sm font-bold text-ink'>Đổi mật khẩu</h2>
          <form onSubmit={handlePasswordSubmit} className='grid gap-4'>
            {passwordError && <Notice>{passwordError}</Notice>}
            {passwordMessage && <Notice tone='success'>{passwordMessage}</Notice>}
            <Input
              label='Mật khẩu hiện tại'
              type='password'
              autoComplete='current-password'
              value={oldPassword}
              onChange={(event) => setOldPassword(event.target.value)}
              required
            />
            <Input
              label='Mật khẩu mới'
              type='password'
              autoComplete='new-password'
              minLength={6}
              hint='Mật khẩu cần có ít nhất 6 ký tự.'
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              required
            />
            <Input
              label='Nhập lại mật khẩu mới'
              type='password'
              autoComplete='new-password'
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
            />
            <div>
              <Button type='submit' loading={passwordLoading} loadingText='Đang đổi mật khẩu...'>Đổi mật khẩu</Button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
