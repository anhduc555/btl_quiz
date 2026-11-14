import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const initialState = {
  userId: null,
  examId: null,
  submissionId: null,
  questions: [],
  answers: {}, // { [questionId]: selectedIndex | null }
  currentIndex: 0,
  endTime: null, // ms, = startedAt + duration (phút)
};

// Store chỉ giữ _id/content/options của câu hỏi — server không bao giờ gửi correctIndex khi đang làm bài.
export const useExamStore = create(
  persist(
    (set) => ({
      ...initialState,

      // Nhận response của POST /api/submissions/start
      startExam: (data, userId) =>
        set({
          userId,
          examId: data.examId,
          submissionId: data.submissionId,
          questions: data.questions,
          answers: Object.fromEntries(data.questions.map((q) => [q._id, null])),
          currentIndex: 0,
          endTime: new Date(data.startedAt).getTime() + data.duration * 60 * 1000,
        }),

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
