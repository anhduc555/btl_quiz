import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import LoadingState from '../components/ui/LoadingState';
import PageHeader from '../components/ui/PageHeader';
import Select from '../components/ui/Select';
import Pagination from '../components/Pagination';
import {
  deleteQuestion,
  getQuestions,
  getSubjects,
} from '../services/questionService';

const PAGE_LIMIT = 10;
const getQuestionId = (question) => question.id || question._id;

const primaryLinkClass =
  'inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-4 py-2.5 font-semibold text-surface no-underline transition-colors hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';
const outlineLinkClass =
  'inline-flex min-h-11 items-center rounded-md border border-line px-3 py-2 font-semibold text-ink no-underline hover:bg-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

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
  const [actionError, setActionError] = useState('');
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
        setError(err.response?.data?.message || 'Không tải được danh sách câu hỏi.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [page, refreshVersion, subject]);

  useEffect(() => {
    let active = true;
    getSubjects()
      .then(({ data }) => { if (active) setSubjects(data); })
      .catch((err) => {
        if (active) setSubjectsError(err.response?.data?.message || 'Không tải được danh sách môn học.');
      });
    return () => { active = false; };
  }, []);

  const retryList = () => {
    setLoading(true);
    setRefreshVersion((version) => version + 1);
  };

  const handleSubjectChange = (event) => {
    setLoading(true);
    setSubject(event.target.value);
    setPage(1);
  };

  const handleDelete = async (question) => {
    if (!window.confirm('Bạn có chắc muốn xóa câu hỏi này? Thao tác này không thể hoàn tác.')) return;
    const id = getQuestionId(question);
    setDeletingId(id);
    setActionError('');
    setMessage('');
    try {
      await deleteQuestion(id);
      setMessage('Đã xóa câu hỏi.');
      setLoading(true);
      if (items.length === 1 && page > 1) setPage((currentPage) => currentPage - 1);
      else setRefreshVersion((version) => version + 1);
    } catch (err) {
      // Lỗi khi xóa chỉ báo trên trang, không che mất danh sách đang hiển thị.
      setActionError(err.response?.data?.message || 'Không xóa được câu hỏi.');
    } finally {
      setDeletingId('');
    }
  };

  const addQuestionLink = (
    <Link className={primaryLinkClass} to='/teacher/questions/new'>
      Thêm câu hỏi
    </Link>
  );

  const renderActions = (question, id, className) => (
    <div className={className}>
      <Link className={outlineLinkClass} to={`/teacher/questions/${id}/edit`}>Sửa</Link>
      <Button
        size='sm'
        variant='danger'
        loading={deletingId === id}
        loadingText='Đang xóa…'
        disabled={Boolean(deletingId && deletingId !== id)}
        onClick={() => handleDelete(question)}
      >
        Xóa
      </Button>
    </div>
  );

  return (
    <section className='space-y-6' aria-labelledby='question-list-title'>
      <PageHeader
        id='question-list-title'
        eyebrow='Khu vực giảng viên'
        title='Ngân hàng câu hỏi'
        description='Quản lý câu hỏi và lựa chọn dùng trong các đề thi.'
        actions={addQuestionLink}
      />

      {message && (
        <p className='rounded-md border border-success bg-success-soft px-4 py-3 text-ui-caption text-success' role='status'>
          {message}
        </p>
      )}
      {actionError && (
        <div className='rounded-md border border-danger bg-danger-soft px-4 py-3'>
          <ErrorState layout='inline' title={null} message={actionError} />
        </div>
      )}
      {subjectsError && (
        <p className='rounded-md border border-warning bg-warning-soft px-4 py-3 text-ui-caption text-warning' role='alert'>
          {subjectsError}
        </p>
      )}

      <div className='max-w-sm'>
        <Select
          id='question-subject-filter'
          label='Lọc theo môn học'
          value={subject}
          onChange={handleSubjectChange}
        >
          <option value=''>Tất cả môn học</option>
          {subjects.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </Select>
      </div>

      <div className='overflow-hidden rounded-md border border-line-soft bg-surface shadow-card'>
        {loading ? (
          <LoadingState label='Đang tải câu hỏi…' />
        ) : error ? (
          <ErrorState message={error} onRetry={retryList} />
        ) : items.length === 0 ? (
          <EmptyState
            title='Chưa có câu hỏi'
            message={subject ? 'Không có câu hỏi nào thuộc môn học này.' : 'Thêm câu hỏi để bắt đầu tạo đề thi.'}
            action={subject ? undefined : addQuestionLink}
          />
        ) : (
          <>
            <div className='hidden overflow-x-auto md:block'>
              <table className='w-full border-collapse text-left text-ui-caption'>
                <thead className='bg-page text-ui-label uppercase tracking-wide text-ink-muted'>
                  <tr>
                    <th className='px-4 py-3 font-semibold' scope='col'>Nội dung</th>
                    <th className='px-4 py-3 font-semibold' scope='col'>Môn</th>
                    <th className='px-4 py-3 font-semibold' scope='col'>Độ khó</th>
                    <th className='px-4 py-3 text-right font-semibold' scope='col'>Thao tác</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-line-soft'>
                  {items.map((question) => {
                    const id = getQuestionId(question);
                    return (
                      <tr key={id} className='align-top hover:bg-page/70'>
                        <td className='max-w-xl px-4 py-4 text-ink'>
                          <p className='line-clamp-2 break-words' title={question.content}>{question.content}</p>
                        </td>
                        <td className='max-w-[12rem] break-words px-4 py-4 text-ink-muted'>{question.subject}</td>
                        <td className='px-4 py-4'><Badge kind='difficulty' status={question.difficulty} /></td>
                        <td className='px-4 py-4'>
                          {renderActions(question, id, 'flex flex-wrap justify-end gap-2')}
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
                  <article className='space-y-3 rounded-md border border-line-soft p-4' key={id}>
                    <h2 className='break-words text-ui-title-sm font-semibold text-ink'>{question.content}</h2>
                    <p className='break-words text-ui-caption text-ink-muted'>{question.subject}</p>
                    <Badge kind='difficulty' status={question.difficulty} />
                    {renderActions(question, id, 'flex flex-wrap gap-2')}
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
