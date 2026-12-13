
import api from "./api";

export const sendChatMessage = async (message, conversationId = null) => {
  const response = await api.post("/ai-chat/message", {
    message,
    conversation_id: conversationId,
  });

  return response.data;
};

export const getConversations = async () => {
  const response = await api.get("/ai-chat/conversations");
  return response.data;
};

export const getConversationMessages = async (conversationId) => {
  const response = await api.get(
    `/ai-chat/conversations/${conversationId}/messages`
  );

  return response.data;
};
