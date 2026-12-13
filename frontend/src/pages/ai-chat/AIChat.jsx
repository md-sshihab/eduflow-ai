
import { useEffect, useState } from "react";
import {
  Bot,
  Send,
  User,
  Sparkles,
  Plus,
  MessageSquare,
  Clock,
  LoaderCircle,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import {
  sendChatMessage,
  getConversations,
  getConversationMessages,
} from "../../services/aiChatService";

const initialMessages = [
  {
    id: "welcome",
    role: "assistant",
    content:
      "Hello! I'm EduFlow AI Assistant. I can help you with student information, attendance reports, fee status, and exam results. How can I help you today?",
  },
];

const suggestions = [
  "Show student information",
  "Check fee status",
  "Generate attendance report",
  "Show exam results",
];

export default function AIChat() {
  const [messages, setMessages] = useState(initialMessages);
  const [conversations, setConversations] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [error, setError] = useState("");

  const loadConversations = async () => {
    try {
      const data = await getConversations();
      setConversations(data);
    } catch (err) {
      console.error("Failed to load conversations:", err);
      setError("Could not load chat history.");
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async API loading
    loadConversations();
  }, []);

  const openConversation = async (id) => {
    if (loading) return;

    setConversationId(id);
    setLoading(true);
    setError("");

    try {
      const data = await getConversationMessages(id);
      setMessages(data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Could not load conversation messages."
      );
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    if (loading) return;

    setMessages(initialMessages);
    setConversationId(null);
    setInput("");
    setError("");
  };

  const sendMessage = async (text = input) => {
    const value = text.trim();

    if (!value || loading) return;

    const userMessage = {
      id: `user-${crypto.randomUUID()}`,
      role: "user",
      content: value,
    };

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const data = await sendChatMessage(value, conversationId);

      setConversationId(data.conversation_id);

      setMessages((current) => [
        ...current,
        {
          id: `assistant-${crypto.randomUUID()}`,
          role: "assistant",
          content: data.assistant_message,
        },
      ]);

      await loadConversations();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-120px)] min-h-[550px] overflow-hidden rounded-xl border border-slate-200 bg-white">

      {/* Conversation Sidebar */}
      {sidebarOpen && (
        <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-slate-50">

          <div className="flex items-center justify-between border-b border-slate-200 p-4">
            <h2 className="font-bold text-slate-800">
              Chat History
            </h2>

            <button
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-200"
              title="Close sidebar"
            >
              <PanelLeftClose size={18} />
            </button>
          </div>

          <div className="p-3">
            <button
              onClick={startNewChat}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Plus size={17} />
              New Chat
            </button>
          </div>

          <div className="flex-1 space-y-1 overflow-y-auto px-3 pb-3">

            {historyLoading ? (
              <div className="flex items-center justify-center gap-2 py-6 text-sm text-slate-500">
                <LoaderCircle size={16} className="animate-spin" />
                Loading history...
              </div>
            ) : conversations.length === 0 ? (
              <p className="px-2 py-6 text-center text-xs text-slate-400">
                No previous conversations.
              </p>
            ) : (
              conversations.map((conversation) => (
                <button
                  key={conversation.id}
                  onClick={() => openConversation(conversation.id)}
                  disabled={loading}
                  className={`w-full rounded-lg p-3 text-left transition ${
                    conversationId === conversation.id
                      ? "bg-indigo-100 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <MessageSquare size={15} className="shrink-0" />

                    <span className="truncate text-sm font-medium">
                      {conversation.title}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-1 pl-6 text-xs text-slate-400">
                    <Clock size={12} />
                    {new Date(
                      conversation.updated_at
                    ).toLocaleDateString()}
                  </div>
                </button>
              ))
            )}

          </div>
        </aside>
      )}

      {/* Main Chat */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 p-4 sm:p-5">

          <div className="flex items-center gap-3">

            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                title="Open sidebar"
              >
                <PanelLeftOpen size={19} />
              </button>
            )}

            <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
              <Bot size={24} />
            </div>

            <div>
              <h1 className="font-bold text-slate-800">
                EduFlow AI Assistant
              </h1>

              <p className="text-xs text-green-600">
                AI Assistant
              </p>
            </div>
          </div>

          <button
            onClick={startNewChat}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">New Chat</span>
          </button>

        </div>

        {/* Messages */}
        <div className="flex-1 space-y-5 overflow-y-auto bg-slate-50 p-4 sm:p-5">

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${
                message.role === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                  message.role === "assistant"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                {message.role === "assistant" ? (
                  <Bot size={19} />
                ) : (
                  <User size={19} />
                )}
              </div>

              <div
                className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-6 sm:max-w-[75%] ${
                  message.role === "assistant"
                    ? "rounded-tl-none bg-white text-slate-700 shadow-sm"
                    : "rounded-tr-none bg-indigo-600 text-white"
                }`}
              >
                {message.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-white">
                <Bot size={19} />
              </div>

              <div className="rounded-xl bg-white px-4 py-3 text-sm text-indigo-600 shadow-sm">
                EduFlow AI is thinking...
              </div>
            </div>
          )}

          {error && (
            <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </p>
          )}

        </div>

        {/* Suggestions */}
        {messages.length === 1 && (
          <div className="border-t border-slate-100 bg-white px-5 pt-4">

            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Sparkles size={16} className="text-indigo-600" />
              Suggested questions
            </div>

            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => sendMessage(suggestion)}
                  disabled={loading}
                  className="rounded-full border border-slate-200 px-3 py-2 text-xs text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>

          </div>
        )}

        {/* Input */}
        <div className="border-t border-slate-200 bg-white p-4">

          <form
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-3"
          >
            <div className="flex flex-1 items-center rounded-xl border border-slate-200 px-4 focus-within:border-indigo-400">

              <MessageSquare size={18} className="shrink-0 text-slate-400" />

              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask EduFlow AI anything..."
                disabled={loading}
                className="w-full bg-transparent px-3 py-3 text-sm outline-none"
              />

            </div>

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="rounded-xl bg-indigo-600 p-3 text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Send size={19} />
            </button>
          </form>

          <p className="mt-2 text-center text-xs text-slate-400">
            EduFlow AI can make mistakes. Verify important information.
          </p>

        </div>
      </div>
    </div>
  );
}
