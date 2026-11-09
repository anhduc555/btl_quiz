import api from './api';

export const getQuestions = async () => {
  return await api.get('/questions');
};

export const createQuestion = async (questionData) => {
  return await api.post('/questions', questionData);
};