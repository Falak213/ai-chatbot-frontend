import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
});

const getErrorMessage = (error) => {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.response?.data?.error) return error.response.data.error;
  if (error.message) return error.message;
  return 'Unexpected API error.';
};

const conversationPath = (conversationId) =>
  '/chat/conversations/' + encodeURIComponent(conversationId);

export const createChatMessage = async ({ message, conversationId }) => {
  try {
    const response = await api.post('/chat', { message, conversationId });
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

export const getConversations = async (archived = false) => {
  try {
    const response = await api.get('/chat/conversations', { params: { archived } });
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

export const getConversation = async (conversationId) => {
  try {
    const response = await api.get(conversationPath(conversationId));
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

export const deleteConversation = async (conversationId) => {
  try {
    const response = await api.delete(conversationPath(conversationId));
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

export const pinConversation = async (conversationId, value) => {
  try {
    const response = await api.post(
      conversationPath(conversationId) + '/pin',
      { value },
    );
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

export const archiveConversation = async (conversationId, value) => {
  try {
    const response = await api.post(
      conversationPath(conversationId) + '/archive',
      { value },
    );
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};
