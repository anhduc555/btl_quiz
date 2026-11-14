import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const initialState = {
  userId: null,
  examId: null,
  submissionId: null,
  questions: [],
  answers: {}, // { [questionId]: selectedIndex | null }
  currentIndex: 0,
  endTime: null, // ms theo đồng hồ máy này = hạn chót của server đã bù lệch đồng hồ
};

// Dựng map đáp án theo thứ tự câu hỏi; saved là [{ question, selectedIndex }] từ server
export const buildAnswerMap = (questions, saved = []) => {
  const byQuestion = new Map(saved.map((a) => [String(a.question), a.selectedIndex]));
  return Object.fromEntries(
    questions.map((q) => [q._id, byQuestion.has(String(q._id)) ? byQuestion.get(String(q._id)) : null])
  );
};

// Store chỉ giữ _id/content/options của câu hỏi — server không bao giờ gửi correctIndex khi đang làm bài.
export const useExamStore = create(
  persist(
    (set) => ({
      ...initialState,

      // Nhận response của POST /api/submissions/start hoặc GET /api/submissions/active.
      // localAnswers: đáp án trên máy (có thể mới hơn server nếu chưa kịp lưu nháp) thì ưu tiên giữ.
      startExam: (data, userId, localAnswers = null) => {
        // Bù lệch đồng hồ giữa máy và server để hạn chót khớp với server
        const offset = data.serverTime ? new Date(data.serverTime).getTime() - Date.now() : 0;
        const expires = data.expiresAt
          ? new Date(data.expiresAt).getTime()
          : new Date(data.startedAt).getTime() + data.duration * 60 * 1000;

        const fromServer = buildAnswerMap(data.questions, data.answers);
        const answers = localAnswers
          ? Object.fromEntries(
              data.questions.map((q) => [q._id, q._id in localAnswers ? localAnswers[q._id] : fromServer[q._id]])
            )
          : fromServer;

        set({
          userId,
          examId: data.examId,
          submissionId: data.submissionId,
          questions: data.questions,
          answers,
          currentIndex: 0,
          endTime: expires - offset,
        });
      },

      selectAnswer: (questionId, selectedIndex) =>
        set((state) => ({ answers: { ...state.answers, [questionId]: selectedIndex } })),

      goTo: (index) =>
        set((state) => ({
          currentIndex: Math.min(Math.max(index, 0), Math.max(state.questions.length - 1, 0)),
        })),

      reset: () => set({ ...initialState }),
    }),
    { name: 'exam-session' }
  )
);

// Chuyển answers của store sang dạng body API: [{ question, selectedIndex }]
export const toAnswerPayload = (answers) =>
  Object.entries(answers).map(([question, selectedIndex]) => ({ question, selectedIndex }));
