import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

const getErrorMessage = (error) => {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.response?.data?.error) return error.response.data.error;
  if (error.message) return error.message;
  return 'Unexpected API error.';
};

export const createChatMessage = async ({ message, conversationId }) => {
  try {
    const response = await api.post('/chat', { message, conversationId });
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

export const getConversations = async () => {
  try {
    const response = await api.get('/chat/conversations');
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

export const getConversation = async (conversationId) => {
  try {
    const response = await api.get("/chat/conversations/" + conversationId);
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};
