import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await api.post('/auth/login', form);
      login(data);
      navigate(data.user.role === 'teacher' ? '/teacher/questions' : '/exams');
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
      <h1 className='text-2xl font-bold'>Đăng nhập</h1>

      {error && <p className='text-red-600'>{error}</p>}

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
        placeholder='Mật khẩu'
        className='w-full rounded border p-2'
        required
      />

      <button
        disabled={loading}
        className='w-full rounded bg-blue-600 p-2 text-white'
      >
        {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
      </button>
    </form>
  );
}