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
  saved: 'Đã lưu nháp tự động',
  saving: 'Đang lưu nháp...',
  error: 'Chưa lưu được — sẽ thử lại khi chọn đáp án',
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

  const [examMeta, setExamMeta] = useState(null);
  const [flagged, setFlagged] = useState({}); // State cục bộ đánh dấu câu hỏi xem lại (client-only)
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [saveState, setSaveState] = useState('saved');
  const [now, setNow] = useState(() => Date.now());

  const startedFor = useRef(null);
  const submittingRef = useRef(false);
  const autoSubmitTried = useRef(false);
  const lastSavedRef = useRef(null);
  const saveChainRef = useRef(Promise.resolve());

  const hasSession = Boolean(submissionId) && storeExamId === examId && storeUserId === user?.id;

  // Lấy thêm tiêu đề và môn học của đề thi để hiển thị trên header phòng thi (theo contract)
  useEffect(() => {
    let active = true;
    api
      .get('/exams')
      .then(({ data }) => {
        if (!active) return;
        const list = data.items || data || [];
        const found = list.find((item) => item._id === examId);
        if (found) setExamMeta(found);
      })
      .catch(() => {
        // Không chặn phòng thi nếu gọi metadata phụ thất bại
      });
    return () => {
      active = false;
    };
  }, [examId]);

    // 1. Hỏi server mỗi lần mở trang xem học sinh đang ở đâu với đề này (server là nguồn đúng):
  //    - đang làm dở  → khôi phục câu hỏi, đáp án đã lưu và hạn chót (reload, xóa localStorage, đổi thiết bị)
  //    - đã nộp (kể cả hết giờ và bị tự nộp) → chuyển thẳng sang trang kết quả
  //    - chưa có bài nào (404) → mới gọi start để tạo bài. Có bài rồi thì không bao giờ gọi start.
  useEffect(() => {
    if (!user?.id || startedFor.current === examId) return;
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
  }, [examId, user?.id, navigate, reset, startExam]);

  // 2. Nộp bài (thủ công hoặc khi hết giờ)
  const doSubmit = useCallback(async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError('');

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

  // 3. Đồng hồ: luôn tính từ endTime, hết giờ thì tự nộp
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

  // 4. Tự lưu nháp sau khi đổi đáp án (debounce)
  useEffect(() => {
    if (!hasSession) return undefined;
    if (JSON.stringify(answers) === lastSavedRef.current) return undefined;

    const timer = setTimeout(() => {
      if (submittingRef.current) return;

      saveChainRef.current = saveChainRef.current.then(async () => {
        if (submittingRef.current) return;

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
      ? `Bạn còn ${unanswered} câu chưa trả lời (tính là sai). Bạn vẫn muốn nộp bài chứ?`
      : 'Bạn chắc chắn muốn nộp bài thi này?';
    if (window.confirm(text)) doSubmit();
  };

  const toggleFlag = (qId) => {
    setFlagged((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  if (error) {
    return (
      <div className="min-h-screen bg-[#f0f0ef] p-6 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4">
          <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </div>
          <div className="flex items-center justify-between text-sm font-medium pt-2">
            <Link to="/submissions/history" className="text-[#951e34] hover:underline">
              ← Xem lịch sử làm bài
            </Link>
            <Link to="/exams" className="!text-gray-600 hover:!text-[#202127] hover:underline">
              Về danh sách đề
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!hasSession) {
    return (
      <div className="min-h-screen bg-[#f0f0ef] flex items-center justify-center">
        <p className="text-sm font-medium !text-gray-600">Đang chuẩn bị phòng thi...</p>
      </div>
    );
  }

  const remaining = endTime ? Math.max(0, endTime - now) : 0;
  const question = questions[currentIndex];
  const answeredCount = Object.values(answers).filter((v) => v !== null).length;
  const lowTime = remaining <= 60 * 1000;
  const isCurrentFlagged = Boolean(flagged[question?._id]);

  return (
    <div className="min-h-screen bg-[#f0f0ef] !text-[#202127] font-sans pb-12">
      {/* Thanh thông tin phòng thi cố định phía trên */}
      <header className="sticky top-0 z-20 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-[#951e34] text-white font-bold rounded flex items-center justify-center w-9 h-9 text-sm shrink-0">
              Đ
            </div>
            <div>
              <div className="flex items-center gap-2">
                {examMeta?.subject && (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-red-50 text-[#951e34]">
                    {examMeta.subject}
                  </span>
                )}
                <h1 className="font-bold text-base sm:text-lg leading-tight !text-[#202127]">
                  {examMeta?.title || 'Phòng thi trực tuyến'}
                </h1>
              </div>
              <p className="text-xs !text-gray-500 mt-0.5">
                Thí sinh: <span className="font-medium !text-[#202127]">{user?.name || 'Học sinh'}</span> ·{' '}
                <span
                  className={
                    saveState === 'error'
                      ? 'text-red-600 font-medium'
                      : saveState === 'saving'
                        ? 'text-amber-600'
                        : 'text-emerald-700'
                  }
                >
                  {SAVE_TEXT[saveState]}
                </span>
              </p>
            </div>
          </div>

          {/* Đồng hồ đếm ngược */}
          <div className="flex items-center gap-3 bg-[#f8f8f7] border border-gray-200 px-4 py-2 rounded-lg">
            <span className="text-xs font-medium !text-gray-500 uppercase tracking-wide">Thời gian còn lại</span>
            <span
              className={`text-xl sm:text-2xl font-bold tabular-nums ${
                lowTime ? 'text-[#951e34] animate-pulse' : '!text-[#202127]'
              }`}
            >
              {formatTime(remaining)}
            </span>
          </div>
        </div>
      </header>

      {/* Khu vực làm bài chính */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_290px] items-start">
          {/* Cột trái: Nội dung câu hỏi và 4 phương án */}
          <section className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-gray-100">
              <span className="text-xs font-bold uppercase tracking-wider text-[#951e34]">
                Câu hỏi {currentIndex + 1} / {questions.length}
              </span>

              <button
                type="button"
                onClick={() => toggleFlag(question._id)}
                className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition flex items-center gap-1.5 ${
                  isCurrentFlagged
                    ? 'bg-amber-50 border-amber-300 text-amber-800'
                    : 'bg-white border-gray-200 !text-gray-600 hover:bg-gray-50'
                }`}
              >
                <span>{isCurrentFlagged ? '★ Đã đánh dấu xem lại' : '☆ Đánh dấu xem lại'}</span>
              </button>
            </div>

            {/* Nội dung câu hỏi (hỗ trợ giữ xuống dòng nếu là đoạn code/SQL) */}
            <div className="mb-6 text-base sm:text-lg font-medium leading-relaxed !text-[#202127] whitespace-pre-line">
              {question.content}
            </div>

            {/* 4 lựa chọn A, B, C, D */}
            <div className="space-y-3">
              {question.options.map((option, i) => {
                const selected = answers[question._id] === i;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => selectAnswer(question._id, i)}
                    className={`group flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition ${
                      selected
                        ? 'border-[#951e34] bg-[#951e34]/5 shadow-sm'
                        : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 transition ${
                        selected
                          ? 'bg-[#951e34] text-white'
                          : 'bg-gray-100 !text-gray-700 group-hover:bg-gray-200'
                      }`}
                    >
                      {LABELS[i]}
                    </span>
                    <span className="text-sm sm:text-base leading-relaxed !text-[#202127] pt-0.5 whitespace-pre-line">
                      {option}
                    </span>
                  </button>
                );
              })}
            </div>

            {answers[question._id] !== null && (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => selectAnswer(question._id, null)}
                  className="text-xs font-medium !text-gray-500 hover:text-[#951e34] underline"
                >
                  Bỏ chọn đáp án câu này
                </button>
              </div>
            )}

            {/* Thanh điều hướng Câu trước / Câu sau */}
            <div className="mt-8 pt-5 border-t border-gray-100 flex items-center justify-between">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => goTo(currentIndex - 1)}
                className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium !text-[#202127] hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                ← Câu trước
              </button>
              <button
                type="button"
                disabled={currentIndex === questions.length - 1}
                onClick={() => goTo(currentIndex + 1)}
                className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium !text-[#202127] hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                Câu sau →
              </button>
            </div>
          </section>

          {/* Cột phải: Phiếu trả lời & Nút nộp bài */}
          <aside className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="font-bold text-sm !text-[#202127]">Phiếu trả lời</h2>
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-gray-100 !text-[#202127]">
                {answeredCount}/{questions.length} câu
              </span>
            </div>

            {/* Lưới các ô số câu hỏi */}
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, i) => {
                const done = answers[q._id] !== null;
                const current = i === currentIndex;
                const isFlag = Boolean(flagged[q._id]);

                return (
                  <button
                    key={q._id}
                    type="button"
                    onClick={() => goTo(i)}
                    className={`relative h-9 rounded-lg text-xs font-bold transition ${
                      done
                        ? 'bg-[#951e34] text-white'
                        : 'border border-gray-200 bg-white !text-gray-700 hover:bg-gray-50'
                    } ${current ? 'ring-2 ring-offset-1 ring-[#202127]' : ''}`}
                  >
                    {i + 1}
                    {isFlag && (
                      <span
                        title="Đã đánh dấu xem lại"
                        className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border border-white"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Chú thích trạng thái ô */}
            <div className="grid grid-cols-2 gap-2 text-[11px] !text-gray-500 pt-2 border-t border-gray-100">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#951e34] inline-block"></span>
                <span>Đã làm</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded border border-gray-300 bg-white inline-block"></span>
                <span>Chưa làm</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-amber-400 inline-block"></span>
                <span>Xem lại</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded border border-gray-400 ring-1 ring-[#202127] inline-block"></span>
                <span>Đang xem</span>
              </div>
            </div>

            {submitError && (
              <p className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-xs text-red-700">
                {submitError}
              </p>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitClick}
              className="w-full rounded-xl bg-[#951e34] px-4 py-3 text-sm font-bold text-white hover:bg-[#7a182a] disabled:opacity-50 shadow-sm transition"
            >
              {submitting ? 'Đang nộp bài...' : 'Nộp bài thi'}
            </button>
          </aside>
        </div>
      </main>
    </div>
  );
}