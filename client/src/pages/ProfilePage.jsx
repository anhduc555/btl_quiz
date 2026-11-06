import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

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
      const { data } = await api.put('/users/me', { name });
      updateUser(data);
      setProfileMessage('Cập nhật họ tên thành công');
    } catch (err) {
      setProfileError(
        err.response?.data?.message || 'Không cập nhật được hồ sơ'
      );
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setPasswordError('');
    setPasswordMessage('');

    if (newPassword !== confirmPassword) {
      setPasswordError('Mật khẩu mới nhập lại không khớp');
      return;
    }

    setPasswordLoading(true);

    try {
      const { data } = await api.put('/users/me/password', {
        oldPassword,
        newPassword,
      });
      setPasswordMessage(data.message);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(
        err.response?.data?.message || 'Không đổi được mật khẩu'
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className='mx-auto max-w-xl space-y-8'>
      <h1 className='text-2xl font-bold'>Hồ sơ cá nhân</h1>

      <form
        onSubmit={handleProfileSubmit}
        className='space-y-4 rounded border p-6'
      >
        <h2 className='text-lg font-semibold'>Thông tin tài khoản</h2>
        <p>Email: {user?.email}</p>
        <p>Vai trò: {user?.role}</p>

        {profileError && <p className='text-red-600'>{profileError}</p>}
        {profileMessage && <p className='text-green-700'>{profileMessage}</p>}

        <label className='block'>
          Họ tên
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className='mt-1 w-full rounded border p-2'
            required
          />
        </label>

        <button
          disabled={profileLoading}
          className='rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50'
        >
          {profileLoading ? 'Đang lưu...' : 'Lưu họ tên'}
        </button>
      </form>

      <form
        onSubmit={handlePasswordSubmit}
        className='space-y-4 rounded border p-6'
      >
        <h2 className='text-lg font-semibold'>Đổi mật khẩu</h2>

        {passwordError && <p className='text-red-600'>{passwordError}</p>}
        {passwordMessage && (
          <p className='text-green-700'>{passwordMessage}</p>
        )}

        <input
          type='password'
          value={oldPassword}
          onChange={(event) => setOldPassword(event.target.value)}
          placeholder='Mật khẩu hiện tại'
          autoComplete='current-password'
          className='w-full rounded border p-2'
          required
        />

        <input
          type='password'
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          placeholder='Mật khẩu mới (ít nhất 6 ký tự)'
          autoComplete='new-password'
          minLength={6}
          className='w-full rounded border p-2'
          required
        />

        <input
          type='password'
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          placeholder='Nhập lại mật khẩu mới'
          autoComplete='new-password'
          className='w-full rounded border p-2'
          required
        />

        <button
          disabled={passwordLoading}
          className='rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50'
        >
          {passwordLoading ? 'Đang đổi...' : 'Đổi mật khẩu'}
        </button>
      </form>
    </div>
  );
}