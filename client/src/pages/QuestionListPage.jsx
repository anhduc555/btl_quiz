import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Pagination from '../components/Pagination';
import { styles } from '../components/teacher/styles';
import { Badge, Notice, PageHeader, StateBox } from '../components/teacher/ui';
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
    <section className={styles.page} aria-labelledby='question-list-title'>
      <PageHeader
        title={<span id='question-list-title'>Ngân hàng câu hỏi</span>}
        description='Quản lý câu hỏi và lựa chọn dùng trong các đề thi.'
        actions={
          <Link className={styles.btnPrimary} to='/teacher/questions/new'>
            Thêm câu hỏi
          </Link>
        }
      />

      {message && (
        <Notice tone='success' onDismiss={() => setMessage('')}>
          {message}
        </Notice>
      )}
      {error && (
        <Notice
          onAction={() => {
            setLoading(true);
            setRefreshVersion((currentVersion) => currentVersion + 1);
          }}
        >
          {error}
        </Notice>
      )}
      {subjectsError && <Notice tone='warning'>{subjectsError}</Notice>}

      <div className='mb-4 sm:max-w-sm'>
        <label className={styles.label} htmlFor='question-subject-filter'>
          Lọc theo môn học
        </label>
        <select
          id='question-subject-filter'
          className={styles.input}
          value={subject}
          onChange={handleSubjectChange}
        >
          <option value=''>Tất cả môn học</option>
          {subjects.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </div>

      <div className={`${styles.card} overflow-hidden`}>
        {loading ? (
          <StateBox role='status'>Đang tải câu hỏi…</StateBox>
        ) : items.length === 0 ? (
          <StateBox>
            {error
              ? 'Chưa thể hiển thị danh sách câu hỏi.'
              : subject
                ? 'Không có câu hỏi nào thuộc môn học này.'
                : 'Chưa có câu hỏi nào. Chọn “Thêm câu hỏi” để bắt đầu.'}
          </StateBox>
        ) : (
          <>
            <div className='hidden overflow-x-auto md:block'>
              <table className='w-full border-collapse text-left text-sm'>
                <thead className='border-b border-[#dcdcda] bg-[#f7f7f6]'>
                  <tr>
                    <th className={styles.th} scope='col'>Nội dung</th>
                    <th className={styles.th} scope='col'>Môn</th>
                    <th className={styles.th} scope='col'>Độ khó</th>
                    <th className={`${styles.th} text-right`} scope='col'>Thao tác</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-[#ececea]'>
                  {items.map((question) => {
                    const id = getQuestionId(question);
                    return (
                      <tr key={id} className='align-top hover:bg-[#fafaf9]'>
                        <td className='max-w-xl px-4 py-4 text-[#202127]'>
                          <p className='line-clamp-2 break-words' title={question.content}>{question.content}</p>
                        </td>
                        <td className='max-w-[12rem] break-words px-4 py-4 text-[#3a3b42]'>{question.subject}</td>
                        <td className='px-4 py-4'>
                          <Badge tone={question.difficulty}>{getDifficultyLabel(question.difficulty)}</Badge>
                        </td>
                        <td className='px-4 py-4'>
                          <div className='flex justify-end gap-2'>
                            <Link
                              className={`${styles.btnSecondary} ${styles.btnSmall}`}
                              to={`/teacher/questions/${id}/edit`}
                            >
                              Sửa
                            </Link>
                            <button
                              className={`${styles.btnDanger} ${styles.btnSmall}`}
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
                  <article className='rounded-lg border border-[#dcdcda] p-4' key={id}>
                    <h2 className='m-0 break-words text-base font-semibold text-[#202127]' style={{ fontSize: '1rem', margin: 0, textAlign: 'left' }}>
                      {question.content}
                    </h2>
                    <p className={`mt-2 break-words ${styles.muted}`}>{question.subject}</p>
                    <p className='mt-2'>
                      <Badge tone={question.difficulty}>{getDifficultyLabel(question.difficulty)}</Badge>
                    </p>
                    <div className='mt-4 flex gap-2'>
                      <Link
                        className={`${styles.btnSecondary} ${styles.btnSmall}`}
                        to={`/teacher/questions/${id}/edit`}
                      >
                        Sửa
                      </Link>
                      <button
                        className={`${styles.btnDanger} ${styles.btnSmall}`}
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
