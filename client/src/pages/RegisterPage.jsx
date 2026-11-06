import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Mật khẩu nhập lại không khớp');
      return;
    }

    setLoading(true);

    try {
      const { name, email, password } = form;
      const { data } = await api.post('/auth/register', {
        name,
        email,
        password,
      });

      login(data);
      navigate('/exams');
    } catch (err) {
      setError(err.response?.data?.message || 'Không kết nối được máy chủ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className='mx-auto mt-16 max-w-sm space-y-4 p-4'
    >
      <h1 className='text-2xl font-bold'>Đăng ký</h1>

      {error && <p className='text-red-600'>{error}</p>}

      <input
        name='name'
        value={form.name}
        onChange={handleChange}
        placeholder='Họ tên'
        className='w-full rounded border p-2'
        required
      />

      <input
        name='email'
        type='email'
        value={form.email}
        onChange={handleChange}
        placeholder='Email'
        className='w-full rounded border p-2'
        required
      />

      <input
        name='password'
        type='password'
        value={form.password}
        onChange={handleChange}
        placeholder='Mật khẩu (ít nhất 6 ký tự)'
        className='w-full rounded border p-2'
        minLength={6}
        required
      />

      <input
        name='confirmPassword'
        type='password'
        value={form.confirmPassword}
        onChange={handleChange}
        placeholder='Nhập lại mật khẩu'
        className='w-full rounded border p-2'
        required
      />

      <button
        disabled={loading}
        className='w-full rounded bg-blue-600 p-2 text-white'
      >
        {loading ? 'Đang tạo tài khoản...' : 'Đăng ký'}
      </button>
    </form>
  );
}