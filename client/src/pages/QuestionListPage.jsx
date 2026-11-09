import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Pagination from '../components/Pagination';
import {
  deleteQuestion,
  getQuestions,
  getSubjects,
} from '../services/questionService';

const PAGE_LIMIT = 10;

const getQuestionId = (question) => question.id || question._id;

const getDifficultyLabel = (difficulty) => ({
  easy: 'Dễ',
  medium: 'Trung bình',
  hard: 'Khó',
}[difficulty] || difficulty);

export default function QuestionListPage() {
  const location = useLocation();
  const [items, setItems] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [subject, setSubject] = useState('');
  const [page, setPage] = useState(1);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState('');
  const [error, setError] = useState('');
  const [subjectsError, setSubjectsError] = useState('');
  const [message, setMessage] = useState(location.state?.message || '');

  useEffect(() => {
    let active = true;

    getQuestions({ subject, page, limit: PAGE_LIMIT })
      .then(({ data }) => {
        if (!active) return;
        setItems(data.items);
        setTotal(data.total);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.response?.data?.message || 'Không tải được danh sách câu hỏi.',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, refreshVersion, subject]);

  useEffect(() => {
    getSubjects()
      .then(({ data }) => setSubjects(data))
      .catch((err) => {
        setSubjectsError(
          err.response?.data?.message || 'Không tải được danh sách môn học.',
        );
      });
  }, []);

  const handleSubjectChange = (event) => {
    setLoading(true);
    setSubject(event.target.value);
    setPage(1);
  };

  const handleDelete = async (question) => {
    const confirmed = window.confirm(
      'Bạn có chắc muốn xóa câu hỏi này? Thao tác này không thể hoàn tác.',
    );
    if (!confirmed) return;

    const id = getQuestionId(question);
    setDeletingId(id);
    setError('');
    setMessage('');

    try {
      await deleteQuestion(id);
      setMessage('Đã xóa câu hỏi.');
      setLoading(true);

      if (items.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      } else {
        setRefreshVersion((currentVersion) => currentVersion + 1);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Không xóa được câu hỏi.');
    } finally {
      setDeletingId('');
    }
  };

  return (
    <section
      className='mx-auto my-6 w-full max-w-6xl text-left sm:my-10'
      style={{ textAlign: 'left' }}
      aria-labelledby='question-list-title'
    >
      <header className='mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <p className='mb-1 text-sm font-semibold uppercase tracking-wide text-blue-700'>
            Khu vực giảng viên
          </p>
          <h1
            id='question-list-title'
            className='text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl'
            style={{ margin: 0, fontSize: 'clamp(1.875rem, 4vw, 2.25rem)' }}
          >
            Ngân hàng câu hỏi
          </h1>
          <p className='mt-2 text-sm text-slate-600'>
            Quản lý câu hỏi và lựa chọn dùng trong các đề thi.
          </p>
        </div>
        <Link
          className='inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white no-underline transition hover:bg-blue-700'
          to='/teacher/questions/new'
        >
          Thêm câu hỏi
        </Link>
      </header>

      {message && (
        <p className='mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800' role='status'>
          {message}
        </p>
      )}
      {error && (
        <div className='mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700' role='alert'>
          <span>{error}</span>
          <button
            className='font-semibold underline'
            type='button'
            onClick={() => {
              setLoading(true);
              setRefreshVersion((currentVersion) => currentVersion + 1);
            }}
          >
            Thử lại
          </button>
        </div>
      )}
      {subjectsError && (
        <p className='mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800' role='alert'>
          {subjectsError}
        </p>
      )}

      <div className='mb-4 flex flex-col gap-2 sm:max-w-sm'>
        <label className='text-sm font-semibold text-slate-800' htmlFor='question-subject-filter'>
          Lọc theo môn học
        </label>
        <select
          id='question-subject-filter'
          className='min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
          value={subject}
          onChange={handleSubjectChange}
        >
          <option value=''>Tất cả môn học</option>
          {subjects.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </div>

      <div className='overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm'>
        {loading ? (
          <p className='p-8 text-center text-slate-600' role='status'>
            Đang tải câu hỏi…
          </p>
        ) : items.length === 0 ? (
          <p className='p-8 text-center text-slate-600'>
            {error ? 'Chưa thể hiển thị danh sách câu hỏi.' : 'Chưa có câu hỏi nào.'}
          </p>
        ) : (
          <>
            <div className='hidden overflow-x-auto md:block'>
              <table className='w-full border-collapse text-left text-sm'>
                <thead className='bg-slate-50 text-xs uppercase tracking-wide text-slate-600'>
                  <tr>
                    <th className='px-4 py-3 font-semibold' scope='col'>Nội dung</th>
                    <th className='px-4 py-3 font-semibold' scope='col'>Môn</th>
                    <th className='px-4 py-3 font-semibold' scope='col'>Độ khó</th>
                    <th className='px-4 py-3 text-right font-semibold' scope='col'>Thao tác</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-slate-100'>
                  {items.map((question) => {
                    const id = getQuestionId(question);
                    return (
                      <tr key={id} className='align-top hover:bg-slate-50/70'>
                        <td className='max-w-xl px-4 py-4 text-slate-800'>
                          <p className='line-clamp-2'>{question.content}</p>
                        </td>
                        <td className='px-4 py-4 text-slate-600'>{question.subject}</td>
                        <td className='px-4 py-4 text-slate-600'>
                          {getDifficultyLabel(question.difficulty)}
                        </td>
                        <td className='px-4 py-4'>
                          <div className='flex justify-end gap-2'>
                            <Link
                              className='rounded-md border border-slate-300 px-3 py-1.5 font-medium text-slate-700 no-underline hover:bg-slate-100'
                              to={`/teacher/questions/${id}/edit`}
                            >
                              Sửa
                            </Link>
                            <button
                              className='rounded-md border border-red-200 px-3 py-1.5 font-medium text-red-700 hover:bg-red-50 disabled:opacity-60'
                              type='button'
                              disabled={deletingId === id}
                              onClick={() => handleDelete(question)}
                            >
                              {deletingId === id ? 'Đang xóa…' : 'Xóa'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className='space-y-3 p-3 md:hidden'>
              {items.map((question) => {
                const id = getQuestionId(question);
                return (
                  <article className='rounded-xl border border-slate-200 p-4' key={id}>
                    <h2 className='break-words text-base font-semibold text-slate-900'>
                      {question.content}
                    </h2>
                    <p className='mt-2 text-sm text-slate-600'>{question.subject}</p>
                    <p className='mt-1 text-sm text-slate-600'>
                      Độ khó: {getDifficultyLabel(question.difficulty)}
                    </p>
                    <div className='mt-4 flex gap-2'>
                      <Link
                        className='min-h-10 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 no-underline'
                        to={`/teacher/questions/${id}/edit`}
                      >
                        Sửa
                      </Link>
                      <button
                        className='min-h-10 rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 disabled:opacity-60'
                        type='button'
                        disabled={deletingId === id}
                        onClick={() => handleDelete(question)}
                      >
                        {deletingId === id ? 'Đang xóa…' : 'Xóa'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>

      {!loading && !error && (
        <Pagination
          page={page}
          total={total}
          limit={PAGE_LIMIT}
          onPageChange={(nextPage) => {
            setLoading(true);
            setPage(nextPage);
          }}
        />
      )}
    </section>
  );
}
