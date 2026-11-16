import { useState, useEffect, useRef, useCallback } from 'react';
import {
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';

import { useLanguage } from '../../context/LanguageContext';
import './AIAssistant.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const SELECTED_CONVERSATION_KEY = 'campusOneSelectedConversationId';

const translations = {
  en: {
    title: 'CampusOne AI Assistant',
    subtitle: 'Your smart assistant, always here to help!',
    description: 'I can answer your questions, help with university services, explain academic information, and more.',
    conversations: 'Chat Conversations',
    newChat: 'New Chat',
    placeholder: 'Type your message...',
    welcome: "Hello!\nI'm CampusOne AI, your university assistant.\nHow can I help you today?",
    loading: 'Loading...',
    empty: 'No conversations yet.',
    deleteConfirm: 'Delete this conversation and all its messages?',
    login: 'Please login first.',
    error: 'Something went wrong. Please try again.',
    configError: 'API URL is not configured.',
    createError: 'Could not create conversation.',
    emptyAnswer: 'I could not generate an answer.',
    delete: 'Delete conversation',
  },
  ar: {
    title: 'مساعد CampusOne الذكي',
    subtitle: 'مساعدك الذكي، موجود دائمًا لمساعدتك!',
    description: 'يمكنني الإجابة عن أسئلتك ومساعدتك في الخدمات والمعلومات الأكاديمية.',
    conversations: 'المحادثات',
    newChat: 'محادثة جديدة',
    placeholder: 'اكتب رسالتك هنا...',
    welcome: 'مرحبًا!\nأنا مساعد CampusOne الذكي، مساعدك الجامعي.\nكيف يمكنني مساعدتك اليوم؟',
    loading: 'جارٍ التحميل...',
    empty: 'لا توجد محادثات حتى الآن.',
    deleteConfirm: 'هل تريد حذف هذه المحادثة وجميع رسائلها؟',
    login: 'يرجى تسجيل الدخول أولًا.',
    error: 'حدث خطأ، يرجى المحاولة مرة أخرى.',
    configError: 'لم يتم إعداد رابط API.',
    createError: 'تعذر إنشاء المحادثة.',
    emptyAnswer: 'تعذر إنشاء إجابة.',
    delete: 'حذف المحادثة',
  },
};

const containsArabic = (value) =>
  typeof value === 'string' && /[\u0600-\u06FF]/.test(value);

function AIAssistant() {
  const { language } = useLanguage();
  const isRTL = language === 'ar';
  const t = translations[isRTL ? 'ar' : 'en'];

  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [conversations, setConversations] = useState([]);

  const [selectedConversationId, setSelectedConversationId] = useState(
    () => localStorage.getItem(SELECTED_CONVERSATION_KEY)
  );

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');

  const messagesRef = useRef(null);
  const selectedRef = useRef(selectedConversationId);
  const skipNextLoadRef = useRef(false);

  const welcomeMessage = {
    id: 'welcome',
    sender: 'assistant',
    text: t.welcome,
  };

  const apiRequest = useCallback(async (path, options = {}) => {
    if (!API_BASE_URL) throw new Error('CONFIG_ERROR');

    const token = localStorage.getItem('accessToken');
    if (!token) throw new Error('AUTH_REQUIRED');

    const response = await fetch(
      `${API_BASE_URL.replace(/\/$/, '')}${path}`,
      {
        ...options,
        headers: {
          ...(options.body ? { 'Content-Type': 'application/json' } : {}),
          Authorization: `Bearer ${token}`,
          ...options.headers,
        },
      }
    );

    if (response.status === 401) throw new Error('AUTH_REQUIRED');
    if (!response.ok) throw new Error('REQUEST_FAILED');

    if (response.status === 204) return null;

    return response.json();
  }, []);

  const loadConversations = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const data = await apiRequest('/Ai/conversations');
      const items = Array.isArray(data) ? data : [];

      setConversations(items);

      const savedId = localStorage.getItem(SELECTED_CONVERSATION_KEY);
      const selected = items.find((c) => c.id === savedId) || items[0];

      if (selected) {
        setSelectedConversationId(selected.id);
        selectedRef.current = selected.id;
        localStorage.setItem(SELECTED_CONVERSATION_KEY, selected.id);
      } else {
        setSelectedConversationId(null);
        selectedRef.current = null;
        localStorage.removeItem(SELECTED_CONVERSATION_KEY);
        setMessages([welcomeMessage]);
      }
    } catch (err) {
      console.error(err);
      setError(err.message === 'CONFIG_ERROR' ? t.configError : t.error);
    } finally {
      setIsLoading(false);
    }
  }, [apiRequest, t.configError, t.error]);

  const loadConversation = useCallback(async (id) => {
    if (!id) {
      setMessages([welcomeMessage]);
      return;
    }

    setIsLoadingChat(true);
    setError('');

    try {
      const data = await apiRequest(`/Ai/conversations/${id}`);

      const loadedMessages = (data.messages || []).map((item) => ({
        id: item.id,
        sender: item.sender === 'user' ? 'user' : 'assistant',
        text: item.content,
      }));

      setMessages(loadedMessages.length ? loadedMessages : [welcomeMessage]);
    } catch (err) {
      console.error(err);
      setError(t.error);
    } finally {
      setIsLoadingChat(false);
    }
  }, [apiRequest, t.error]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    selectedRef.current = selectedConversationId;

    if (selectedConversationId) {
      localStorage.setItem(
        SELECTED_CONVERSATION_KEY,
        selectedConversationId
      );
    } else {
      localStorage.removeItem(SELECTED_CONVERSATION_KEY);
    }
  }, [selectedConversationId]);

  useEffect(() => {
    if (isLoading) return;

    if (skipNextLoadRef.current) {
      skipNextLoadRef.current = false;
      return;
    }

    loadConversation(selectedConversationId);
  }, [selectedConversationId, isLoading, loadConversation]);

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const createConversation = async () => {
    if (isCreating) return;

    setIsCreating(true);
    setError('');

    try {
      const conversation = await apiRequest('/Ai/conversations', {
        method: 'POST',
      });

      setConversations((current) => [conversation, ...current]);

      skipNextLoadRef.current = true;
      setSelectedConversationId(conversation.id);
      selectedRef.current = conversation.id;

      localStorage.setItem(
        SELECTED_CONVERSATION_KEY,
        conversation.id
      );

      setMessages([welcomeMessage]);
      return conversation.id;
    } catch (err) {
      console.error(err);
      setError(err.message === 'CONFIG_ERROR' ? t.configError : t.createError);
      return null;
    } finally {
      setIsCreating(false);
    }
  };

  const selectConversation = (id) => {
    if (selectedRef.current === id) return;

    selectedRef.current = id;
    setSelectedConversationId(id);
  };

  const deleteConversation = async (event, id) => {
    event.stopPropagation();

    if (deletingId) return;
    if (!window.confirm(t.deleteConfirm)) return;

    setDeletingId(id);

    try {
      await apiRequest(`/Ai/conversations/${id}`, {
        method: 'DELETE',
      });

      const remaining = conversations.filter((c) => c.id !== id);
      setConversations(remaining);

      if (selectedRef.current === id) {
        if (remaining.length) {
          selectConversation(remaining[0].id);
        } else {
          selectedRef.current = null;
          setSelectedConversationId(null);
          setMessages([welcomeMessage]);
        }
      }
    } catch (err) {
      console.error(err);
      setError(t.error);
    } finally {
      setDeletingId(null);
    }
  };

  const sendMessage = async () => {
    const question = message.trim();

    if (!question || isTyping || isLoadingChat) return;

    let conversationId = selectedRef.current;

    if (!conversationId) {
      conversationId = await createConversation();
      if (!conversationId) return;
    }

    setMessages((current) => [
      ...current,
      {
        id: `user-${Date.now()}`,
        sender: 'user',
        text: question,
      },
    ]);

    setMessage('');
    setIsTyping(true);
    setError('');

    try {
      const data = await apiRequest('/Ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          question,
          conversationId,
        }),
      });

      setMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          sender: 'assistant',
          text: data.answer || t.emptyAnswer,
        },
      ]);

      setConversations((current) =>
        current
          .map((c) =>
            c.id === conversationId
              ? { ...c, updatedAt: new Date().toISOString() }
              : c
          )
          .sort(
            (a, b) =>
              new Date(b.updatedAt) - new Date(a.updatedAt)
          )
      );
    } catch (err) {
      console.error(err);
      setError(err.message === 'AUTH_REQUIRED' ? t.login : t.error);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <div
      className={`ai-assistant-page ${isRTL ? 'rtl' : 'ltr'}`}
      dir={isRTL ? 'rtl' : 'ltr'}
      lang={language}
    >
      <div className="ai-assistant-header">
        <div className="ai-assistant-icon">
          <Sparkles size={32} />
          <Sparkles className="ai-small-sparkle" size={13} />
        </div>

        <div className="ai-assistant-header-text">
          <h1>{t.title}</h1>
          <h2>{t.subtitle}</h2>
          <p>{t.description}</p>
        </div>
      </div>

      <div className="ai-assistant-content">
        <div className="ai-chat-card">
          <div className="ai-messages" ref={messagesRef}>
            {isLoadingChat ? (
              <div className="ai-chat-status">{t.loading}</div>
            ) : (
              messages.map((item) => {
                const arabic = containsArabic(item.text);

                return (
                  <div
                    key={item.id}
                    className={`ai-message-row ${
                      item.sender === 'user' ? 'user-message' : 'ai-message'
                    }`}
                  >
                    {item.sender !== 'user' && (
                      <div className="ai-message-avatar">
                        <Sparkles size={17} />
                      </div>
                    )}

                    <div className="ai-message-content">
                      <div
                        className="ai-message-bubble"
                        dir={arabic ? 'rtl' : 'ltr'}
                      >
                        {item.text}
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {isTyping && (
              <div className="ai-message-row ai-message">
                <div className="ai-message-avatar">
                  <Sparkles size={17} />
                </div>

                <div className="ai-message-bubble typing-bubble">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
          </div>

          {error && <div className="ai-page-error">{error}</div>}

          <div className="ai-input-area">
            <input
              type="text"
              value={message}
              placeholder={t.placeholder}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isTyping || isLoadingChat}
              dir={containsArabic(message) || isRTL ? 'rtl' : 'ltr'}
            />

            <button
              type="button"
              className="ai-send-button"
              onClick={sendMessage}
              disabled={!message.trim() || isTyping || isLoadingChat}
              aria-label="Send message"
            >
              <Send size={20} />
            </button>
          </div>
        </div>

        <aside className="ai-conversations">
          <div className="ai-conversations-header">
            <h2>{t.conversations}</h2>

            <button
              type="button"
              className="ai-new-chat-button"
              onClick={createConversation}
              disabled={isCreating}
            >
              <Plus size={15} />
              <span>{t.newChat}</span>
            </button>
          </div>

          <div className="ai-conversations-list">
            {isLoading ? (
              <div className="ai-conversations-empty">{t.loading}</div>
            ) : conversations.length === 0 ? (
              <div className="ai-conversations-empty">{t.empty}</div>
            ) : (
              conversations.map((conversation) => (
                <div
                  key={conversation.id}
                  role="button"
                  tabIndex={0}
                  className={`ai-conversation-item ${
                    selectedConversationId === conversation.id ? 'active' : ''
                  }`}
                  onClick={() => selectConversation(conversation.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      selectConversation(conversation.id);
                    }
                  }}
                >
                  <MessageSquare
                    size={16}
                    className="ai-conversation-icon"
                  />

                  <span className="ai-conversation-title">
                    {conversation.title}
                  </span>

                  <button
                    type="button"
                    className="ai-delete-conversation"
                    title={t.delete}
                    aria-label={t.delete}
                    disabled={deletingId === conversation.id}
                    onClick={(event) =>
                      deleteConversation(event, conversation.id)
                    }
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default AIAssistant;