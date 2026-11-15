import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { buildAnswerMap, toAnswerPayload, useExamStore } from '../store/examStore';

const LABELS = ['A', 'B', 'C', 'D'];

const formatTime = (ms) => {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${m}:${s}`;
};

const SAVE_TEXT = {
  saved: 'Đã lưu',
  saving: 'Đang lưu...',
  error: 'Chưa lưu được — sẽ thử lại khi bạn chọn đáp án',
};

export default function ExamTakingPage() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const submissionId = useExamStore((s) => s.submissionId);
  const storeExamId = useExamStore((s) => s.examId);
  const storeUserId = useExamStore((s) => s.userId);
  const questions = useExamStore((s) => s.questions);
  const answers = useExamStore((s) => s.answers);
  const currentIndex = useExamStore((s) => s.currentIndex);
  const endTime = useExamStore((s) => s.endTime);
  const startExam = useExamStore((s) => s.startExam);
  const selectAnswer = useExamStore((s) => s.selectAnswer);
  const goTo = useExamStore((s) => s.goTo);
  const reset = useExamStore((s) => s.reset);

  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [saveState, setSaveState] = useState('saved');
  const [now, setNow] = useState(() => Date.now());

  const startedFor = useRef(null); // chặn gọi start hai lần (StrictMode)
  const submittingRef = useRef(false); // true từ lúc bắt đầu nộp: không lưu nháp nữa
  const autoSubmitTried = useRef(false); // hết giờ chỉ tự nộp một lần, lỗi thì để người dùng bấm lại
  const lastSavedRef = useRef(null);
  // Các lần lưu nháp xếp hàng nối đuôi nhau (không bao giờ reject) để không chạy chồng và nộp bài có thể chờ chúng xong
  const saveChainRef = useRef(Promise.resolve());

  // Đã có phiên làm bài hợp lệ của đúng user + đúng đề (ví dụ sau khi reload trang)
  const hasSession = Boolean(submissionId) && storeExamId === examId && storeUserId === user.id;

  // 1. Hỏi server mỗi lần mở trang xem học sinh đang ở đâu với đề này (server là nguồn đúng):
  //    - đang làm dở  → khôi phục câu hỏi, đáp án đã lưu và hạn chót (reload, xóa localStorage, đổi thiết bị)
  //    - đã nộp (kể cả hết giờ và bị tự nộp) → chuyển thẳng sang trang kết quả
  //    - chưa có bài nào (404) → mới gọi start để tạo bài. Có bài rồi thì không bao giờ gọi start.
  useEffect(() => {
    if (startedFor.current === examId) return;
    startedFor.current = examId;

    api
      .get('/submissions/active', { params: { examId } })
      .then(({ data }) => {
        if (data.status === 'submitted') {
          reset(); // bỏ phiên cũ trên máy rồi xem kết quả
          navigate(`/submissions/${data.submissionId}`, { replace: true });
          return null;
        }

        const local = useExamStore.getState();
        const sameSession = local.submissionId === data.submissionId && local.userId === user.id;
        // Đáp án trên máy có thể mới hơn server (chưa kịp lưu nháp) thì giữ lại
        startExam(data, user.id, sameSession ? local.answers : null);
        return data;
      })
      .catch((err) => {
        if (err.response?.status !== 404) throw err;
        // Thực sự chưa có bài nào: bỏ phiên cũ trên máy (nếu có) rồi bắt đầu bài mới
        reset();
        return api.post('/submissions/start', { examId }).then(({ data }) => {
          startExam(data, user.id);
          return data;
        });
      })
      .then((data) => {
        if (!data) return; // đã chuyển sang trang kết quả
        // Mốc "đã lưu trên server" là đáp án server đang có, để đáp án chỉ có trên máy được tự lưu lên
        lastSavedRef.current = JSON.stringify(buildAnswerMap(data.questions, data.answers));
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Không bắt đầu được bài thi.');
      });
  }, [examId, user.id, navigate, reset, startExam]);

  // 2. Nộp bài (thủ công hoặc khi hết giờ)
  const doSubmit = useCallback(async () => {
    if (submittingRef.current) return;
    submittingRef.current = true; // chặn mọi lần lưu nháp mới
    setSubmitting(true);
    setSubmitError('');

    // Chờ lần lưu nháp đang chạy (nếu có) xong rồi mới nộp, tránh lưu nháp ghi chồng sau khi đã nộp
    await saveChainRef.current;

    const { submissionId: id, answers: current } = useExamStore.getState();

    try {
      await api.post(`/submissions/${id}/submit`, { answers: toAnswerPayload(current) });
      navigate(`/submissions/${id}`, { replace: true });
      reset();
    } catch (err) {
      if (err.response?.status === 400 && /đã được nộp/i.test(err.response?.data?.message || '')) {
        navigate(`/submissions/${id}`, { replace: true });
        reset();
        return;
      }
      submittingRef.current = false;
      setSubmitting(false);
      setSubmitError(err.response?.data?.message || 'Không nộp được bài. Hãy bấm "Nộp bài" để thử lại.');
    }
  }, [navigate, reset]);

  // 3. Đồng hồ: luôn tính từ endTime (= startedAt + duration), hết giờ thì tự nộp
  useEffect(() => {
    if (!hasSession || !endTime) return undefined;

    const tick = () => {
      const current = Date.now();
      setNow(current);
      if (current >= endTime && !autoSubmitTried.current) {
        autoSubmitTried.current = true;
        doSubmit();
      }
    };

    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [hasSession, endTime, doSubmit]);

  // 4. Tự lưu nháp sau khi đổi đáp án (debounce, các lần lưu xếp hàng)
  useEffect(() => {
    if (!hasSession) return undefined;
    if (JSON.stringify(answers) === lastSavedRef.current) return undefined;

    const timer = setTimeout(() => {
      if (submittingRef.current) return;

      saveChainRef.current = saveChainRef.current.then(async () => {
        if (submittingRef.current) return; // nộp bài đã bắt đầu → bỏ qua lần lưu này

        const { submissionId: id, answers: latest } = useExamStore.getState();
        const snapshot = JSON.stringify(latest);
        if (snapshot === lastSavedRef.current) return;

        setSaveState('saving');
        try {
          await api.put(`/submissions/${id}`, { answers: toAnswerPayload(latest) });
          lastSavedRef.current = snapshot;
          setSaveState('saved');
        } catch {
          setSaveState('error');
        }
      });
    }, 800);

    return () => clearTimeout(timer);
  }, [answers, hasSession]);

  const handleSubmitClick = () => {
    const unanswered = Object.values(answers).filter((v) => v === null).length;
    const text = unanswered
      ? `Bạn còn ${unanswered} câu chưa trả lời (tính là sai). Vẫn nộp bài?`
      : 'Bạn chắc chắn muốn nộp bài?';
    if (window.confirm(text)) doSubmit();
  };

  if (error) {
    return (
      <div className='space-y-3'>
        <p className='rounded bg-red-50 p-3 text-red-700'>{error}</p>
        <Link to='/submissions/history' className='text-indigo-600 hover:underline'>
          Xem lịch sử làm bài
        </Link>{' '}
        ·{' '}
        <Link to='/exams' className='text-indigo-600 hover:underline'>
          Về danh sách đề
        </Link>
      </div>
    );
  }

  if (!hasSession) return <p>Đang tải đề thi...</p>;

  const remaining = endTime ? Math.max(0, endTime - now) : 0;
  const question = questions[currentIndex];
  const answeredCount = Object.values(answers).filter((v) => v !== null).length;
  const lowTime = remaining <= 60 * 1000;

  return (
    <div className='space-y-4'>
      <div className='sticky top-0 z-10 flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3 shadow-sm'>
        <div>
          <p className='font-semibold text-slate-900'>
            Câu {currentIndex + 1}/{questions.length}
          </p>
          <p className='text-xs text-slate-500'>
            Đã trả lời {answeredCount}/{questions.length} · {SAVE_TEXT[saveState]}
          </p>
        </div>
        <div className={`text-2xl font-bold tabular-nums ${lowTime ? 'text-red-600' : 'text-slate-900'}`}>
          {formatTime(remaining)}
        </div>
      </div>

      <div className='grid gap-4 md:grid-cols-[1fr_220px]'>
        <div className='rounded-lg border border-slate-200 p-4'>
          <p className='mb-4 text-lg font-medium text-slate-900'>{question.content}</p>

          <div className='space-y-2'>
            {question.options.map((option, i) => {
              const selected = answers[question._id] === i;
              return (
                <button
                  key={i}
                  type='button'
                  onClick={() => selectAnswer(question._id, i)}
                  className={`flex w-full items-start gap-3 rounded border p-3 text-left ${
                    selected
                      ? 'border-indigo-600 bg-indigo-50 text-slate-900'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className='font-semibold'>{LABELS[i]}.</span>
                  <span>{option}</span>
                </button>
              );
            })}
          </div>

          {answers[question._id] !== null && (
            <button
              type='button'
              onClick={() => selectAnswer(question._id, null)}
              className='mt-3 text-sm text-slate-500 hover:underline'
            >
              Bỏ chọn
            </button>
          )}

          <div className='mt-6 flex justify-between'>
            <button
              type='button'
              disabled={currentIndex === 0}
              onClick={() => goTo(currentIndex - 1)}
              className='rounded border border-slate-300 px-4 py-2 disabled:opacity-40'
            >
              Câu trước
            </button>
            <button
              type='button'
              disabled={currentIndex === questions.length - 1}
              onClick={() => goTo(currentIndex + 1)}
              className='rounded border border-slate-300 px-4 py-2 disabled:opacity-40'
            >
              Câu sau
            </button>
          </div>
        </div>

        <aside className='space-y-3'>
          <div className='grid grid-cols-5 gap-2'>
            {questions.map((q, i) => {
              const done = answers[q._id] !== null;
              const current = i === currentIndex;
              return (
                <button
                  key={q._id}
                  type='button'
                  onClick={() => goTo(i)}
                  className={`h-9 rounded text-sm font-medium ${
                    done ? 'bg-indigo-600 text-white' : 'border border-slate-300 text-slate-700'
                  } ${current ? 'ring-2 ring-offset-1 ring-indigo-400' : ''}`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          {submitError && <p className='rounded bg-red-50 p-2 text-sm text-red-700'>{submitError}</p>}

          <button
            type='button'
            disabled={submitting}
            onClick={handleSubmitClick}
            className='w-full rounded bg-green-600 px-4 py-2 font-medium text-white hover:bg-green-700 disabled:opacity-50'
          >
            {submitting ? 'Đang nộp...' : 'Nộp bài'}
          </button>
        </aside>
      </div>
    </div>
  );
}
