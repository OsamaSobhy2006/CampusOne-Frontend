import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Search, Send, X, MessageSquarePlus, LoaderCircle } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { searchChatUsers, getConversations, createPrivateConversation, getMessages } from "../../services/chatService";
import { startConnection, joinConversation, leaveConversation, sendMessage as sendSignalRMessage, onReceiveMessage, offReceiveMessage } from "../../services/signalRService";
import { getProfilePictureUrl } from "../../services/authService";
import "./Chat.css";

const PAGE_SIZE = 20;

const translations = {
    en: {
        messages: "Messages",
        newChat: "New Chat",
        searchContacts: "Search conversations",
        searchUsers: "Search by name or email...",
        professors: "Professors",
        students: "Students",
        staff: "Staff",
        noConversations: "No conversations yet",
        noUsers: "No users found",
        selectConversation: "Select a conversation to start messaging",
        typeMessage: "Type your message here...",
        loading: "Loading...",
        loadingMessages: "Loading messages...",
        sending: "Sending...",
        createError: "Unable to create conversation.",
        messageError: "Unable to send message.",
        usersError: "Unable to load users.",
        conversationsError: "Unable to load conversations.",
        messagesError: "Unable to load messages.",
        close: "Close",
        noMessages: "No messages yet. Say hello!",
        loadingMore: "Loading more conversations..."
    },
    ar: {
        messages: "الرسائل",
        newChat: "محادثة جديدة",
        searchContacts: "ابحث في المحادثات",
        searchUsers: "ابحث بالاسم أو البريد الإلكتروني...",
        professors: "أعضاء هيئة التدريس",
        students: "الطلاب",
        staff: "الموظفون",
        noConversations: "لا توجد محادثات حتى الآن",
        noUsers: "لم يتم العثور على مستخدمين",
        selectConversation: "اختر محادثة لبدء المراسلة",
        typeMessage: "اكتب رسالتك هنا...",
        loading: "جاري التحميل...",
        loadingMessages: "جاري تحميل الرسائل...",
        sending: "جاري الإرسال...",
        createError: "تعذر إنشاء المحادثة",
        messageError: "تعذر إرسال الرسالة",
        usersError: "تعذر تحميل المستخدمين",
        conversationsError: "تعذر تحميل المحادثات",
        messagesError: "تعذر تحميل الرسائل",
        close: "إغلاق",
        noMessages: "لا توجد رسائل حتى الآن. ابدأ بالتحية!",
        loadingMore: "جاري تحميل المزيد من المحادثات..."
    }
};

function getInitials(name = "") {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part[0] || "")
        .join("")
        .toUpperCase();
}

function parseServerDate(date) {
    if (!date) return null;
    if (date instanceof Date) return date;

    if (typeof date === "string") {
        const trimmed = date.trim();
        const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(trimmed);
        const normalized =
            /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?$/.test(trimmed) &&
            !hasTimezone
                ? `${trimmed}Z`
                : trimmed;

        return new Date(normalized);
    }

    return new Date(date);
}

function formatMessageTime(date, language) {
    const parsed = parseServerDate(date);
    if (!parsed || Number.isNaN(parsed.getTime())) return "";

    return parsed.toLocaleTimeString(
        language === "ar" ? "ar-EG" : "en-US",
        {
            hour: "numeric",
            minute: "2-digit"
        }
    );
}

function getCurrentUserId() {
    try {
        const token = localStorage.getItem("accessToken");

        if (!token) return null;

        const payload = JSON.parse(
            atob(
                token
                    .split(".")[1]
                    .replace(/-/g, "+")
                    .replace(/_/g, "/")
            )
        );

        return (
            payload.nameid ||
            payload.sub ||
            payload[
                "http\://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
            ] ||
            null
        );
    } catch {
        return null;
    }
}

function UserAvatar({ userId, name, className }) {
    const [image, setImage] = useState({
        userId: null,
        src: null
    });

    useEffect(() => {
        let active = true;
        let objectUrl = null;

        setImage({
            userId,
            src: null
        });

        if (!userId) {
            return () => {
                active = false;
            };
        }

        const loadProfilePicture = async () => {
            try {
                const token = localStorage.getItem("accessToken");

                if (!token) return;

                const response = await fetch(
                    getProfilePictureUrl(userId),
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`
                        },
                        cache: "no-store"
                    }
                );

                if (response.status === 404) {
                    return;
                }

                if (!response.ok) {
                    throw new Error(
                        `Profile picture request failed: ${response.status}`
                    );
                }

                const blob = await response.blob();

                if (!blob.type.startsWith("image/")) {
                    throw new Error("Invalid profile picture format");
                }

                objectUrl = URL.createObjectURL(blob);

                if (active) {
                    setImage({
                        userId,
                        src: objectUrl
                    });
                }
            } catch (error) {
                if (active) {
                    console.warn(
                        `Could not load profile picture for ${userId}:`,
                        error
                    );
                }
            }
        };

        loadProfilePicture();

        return () => {
            active = false;

            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [userId]);

    const currentImage =
        image.userId === userId ? image.src : null;

    return (
        <div className={className}>
            {currentImage ? (
                <img
                    src={currentImage}
                    alt={name || "User"}
                />
            ) : (
                getInitials(name)
            )}
        </div>
    );
}

function Chat() {
    const { language } = useLanguage();

    const isArabic = language === "ar";
    const t = translations[isArabic ? "ar" : "en"];

    const currentUserId = useMemo(
        () => getCurrentUserId(),
        []
    );

    const [conversations, setConversations] = useState([]);
    const [selectedConversationId, setSelectedConversationId] = useState(null);
    const [messages, setMessages] = useState([]);

    const [conversationSearch, setConversationSearch] = useState("");
    const [message, setMessage] = useState("");

    const [loadingConversations, setLoadingConversations] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [sending, setSending] = useState(false);

    const [page, setPage] = useState(1);
    const [hasNextPage, setHasNextPage] = useState(false);
    const [messagesReloadKey, setMessagesReloadKey] = useState(0);

    const [showNewChat, setShowNewChat] = useState(false);
    const [activeCategory, setActiveCategory] = useState("Student");
    const [userSearch, setUserSearch] = useState("");
    const [users, setUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [creatingConversation, setCreatingConversation] = useState(false);

    const [error, setError] = useState("");
    const [signalRReady, setSignalRReady] = useState(false);

    const conversationListRef = useRef(null);
    const messagesAreaRef = useRef(null);
    const searchTimeoutRef = useRef(null);
    const selectedConversationIdRef = useRef(null);
    const joinedConversationRef = useRef(null);

    useEffect(() => {
        selectedConversationIdRef.current = selectedConversationId;
    }, [selectedConversationId]);

    const selectedConversation = conversations.find(
        conversation => conversation.id === selectedConversationId
    );

    const filteredConversations = conversations.filter(conversation =>
        conversation.otherUserName
            ?.toLowerCase()
            .includes(conversationSearch.toLowerCase())
    );

    const handleReceiveMessage = useCallback((incomingMessage) => {
        const activeConversationId = selectedConversationIdRef.current;

        if (!activeConversationId || !incomingMessage) return;

        setMessages(current => {
            const alreadyExists = current.some(
                item => item.id === incomingMessage.id
            );

            if (alreadyExists) return current;

            return [...current, incomingMessage];
        });

        setConversations(current =>
            current.map(conversation =>
                conversation.id === activeConversationId
                    ? {
                        ...conversation,
                        lastMessage: incomingMessage.content,
                        lastMessageAt: incomingMessage.createdAt
                    }
                    : conversation
            )
        );
    }, []);

    useEffect(() => {
        let active = true;

        const connect = async () => {
            try {
                await startConnection();

                if (!active) return;

                onReceiveMessage(handleReceiveMessage);
                setSignalRReady(true);
            } catch (err) {
                if (active) {
                    console.error("SignalR connection error:", err);
                    setError(err.message || "Unable to connect to chat server.");
                }
            }
        };

        connect();

        return () => {
            active = false;
            setSignalRReady(false);
            offReceiveMessage(handleReceiveMessage);
        };
    }, [handleReceiveMessage]);

    useEffect(() => {
        if (!signalRReady || !selectedConversationId) return;

        let active = true;
        let joined = false;

        const switchConversation = async () => {
            try {
                const previousConversationId = joinedConversationRef.current;

                if (
                    previousConversationId &&
                    previousConversationId !== selectedConversationId
                ) {
                    await leaveConversation(previousConversationId);
                    joinedConversationRef.current = null;
                }

                await joinConversation(selectedConversationId);

                if (!active) {
                    await leaveConversation(selectedConversationId);
                    return;
                }

                joined = true;
                joinedConversationRef.current = selectedConversationId;
            } catch (err) {
                if (active) {
                    console.error("SignalR conversation join error:", err);
                    setError(err.message || "Unable to join this conversation.");
                }
            }
        };

        switchConversation();

        return () => {
            active = false;

            if (joined) {
                leaveConversation(selectedConversationId)
                    .catch(err =>
                        console.error("SignalR conversation leave error:", err)
                    );

                if (joinedConversationRef.current === selectedConversationId) {
                    joinedConversationRef.current = null;
                }
            }
        };
    }, [signalRReady, selectedConversationId]);

    const loadConversations = useCallback(
        async (requestedPage = 1) => {
            try {
                if (requestedPage === 1) {
                    setLoadingConversations(true);
                } else {
                    setLoadingMore(true);
                }

                setError("");

                const data = await getConversations(
                    requestedPage,
                    PAGE_SIZE
                );

                const items = data.items || [];

                setConversations(current => {
                    if (requestedPage === 1) {
                        return items;
                    }

                    const existingIds = new Set(
                        current.map(item => item.id)
                    );

                    return [
                        ...current,
                        ...items.filter(
                            item => !existingIds.has(item.id)
                        )
                    ];
                });

                setPage(data.page || requestedPage);
                setHasNextPage(Boolean(data.hasNextPage));

                if (requestedPage === 1 && items.length > 0) {
                    setSelectedConversationId(current =>
                        current || items[0].id
                    );
                }
            } catch (err) {
                setError(
                    err.message || t.conversationsError
                );
            } finally {
                setLoadingConversations(false);
                setLoadingMore(false);
            }
        },
        [t.conversationsError]
    );

    useEffect(() => {
        loadConversations(1);
    }, [loadConversations]);

    const loadMoreConversations = useCallback(() => {
        if (
            loadingConversations ||
            loadingMore ||
            !hasNextPage
        ) {
            return;
        }

        loadConversations(page + 1);
    }, [
        loadingConversations,
        loadingMore,
        hasNextPage,
        page,
        loadConversations
    ]);

    const handleConversationScroll = () => {
        const element = conversationListRef.current;

        if (!element) return;

        const nearBottom =
            element.scrollTop + element.clientHeight >=
            element.scrollHeight - 60;

        if (nearBottom) {
            loadMoreConversations();
        }
    };

    useEffect(() => {
        if (!selectedConversationId) {
            setMessages([]);
            setLoadingMessages(false);
            return;
        }

        let active = true;

        const loadMessages = async () => {
            try {
                setLoadingMessages(true);
                setMessages([]);
                setError("");

                const data = await getMessages(
                    selectedConversationId
                );

                if (active) {
                    setMessages(
                        Array.isArray(data) ? data : []
                    );
                }
            } catch (err) {
                if (active) {
                    setError(
                        err.message || t.messagesError
                    );
                }
            } finally {
                if (active) {
                    setLoadingMessages(false);
                }
            }
        };

        loadMessages();

        return () => {
            active = false;
        };
    }, [
        selectedConversationId,
        messagesReloadKey,
        t.messagesError
    ]);

    useEffect(() => {
        if (
            messagesAreaRef.current &&
            !loadingMessages
        ) {
            messagesAreaRef.current.scrollTop =
                messagesAreaRef.current.scrollHeight;
        }
    }, [messages, loadingMessages]);

    const loadUsers = async search => {
        try {
            setLoadingUsers(true);

            const data = await searchChatUsers(search);

            setUsers(
                Array.isArray(data) ? data : []
            );
        } catch (err) {
            setError(
                err.message || t.usersError
            );
        } finally {
            setLoadingUsers(false);
        }
    };

    const openNewChat = async () => {
        setShowNewChat(true);
        setActiveCategory("Student");
        setUserSearch("");
        setUsers([]);

        await loadUsers("");
    };

    const handleUserSearch = value => {
        setUserSearch(value);

        clearTimeout(searchTimeoutRef.current);

        searchTimeoutRef.current = setTimeout(() => {
            loadUsers(value);
        }, 350);
    };

    useEffect(() => {
        return () => {
            clearTimeout(searchTimeoutRef.current);
        };
    }, []);

    const filteredUsers = users.filter(user => {
        if (
            user.role?.toLowerCase() !==
            activeCategory.toLowerCase()
        ) {
            return false;
        }

        if (!userSearch.trim()) {
            return true;
        }

        const term = userSearch.toLowerCase();

        return (
            user.fullName?.toLowerCase().includes(term) ||
            user.email?.toLowerCase().includes(term)
        );
    });

    const handleCreateConversation = async user => {
        try {
            setCreatingConversation(true);
            setError("");

            const result = await createPrivateConversation(user.id);

            const conversationId =
                typeof result === "string"
                    ? result
                    : result?.conversationId || result?.id;

            if (!conversationId) {
                throw new Error(t.createError);
            }

            const newConversation = {
                id: conversationId,
                otherUserId: user.id,
                otherUserName: user.fullName,
                otherUserProfilePictureUrl: user.profilePictureUrl,
                otherUserRole: user.role,
                lastMessage: null,
                lastMessageAt: null,
                unreadCount: 0
            };

            setConversations(current => [
                newConversation,
                ...current.filter(
                    item => item.id !== conversationId
                )
            ]);

            setShowNewChat(false);
            setMessage("");

            setSelectedConversationId(conversationId);
            setMessagesReloadKey(current => current + 1);

        } catch (err) {
            setError(
                err.message || t.createError
            );
        } finally {
            setCreatingConversation(false);
        }
    };

    const handleSendMessage = async () => {
        const content = message.trim();

        if (
            !content ||
            !selectedConversationId ||
            sending
        ) {
            return;
        }

        try {
            setSending(true);
            setError("");

            await sendSignalRMessage(
                selectedConversationId,
                content
            );

            setMessage("");

            const firstPage = await getConversations(
                1,
                PAGE_SIZE
            );

            setConversations(current => {
                const refreshed = firstPage.items || [];
                const refreshedIds = new Set(
                    refreshed.map(item => item.id)
                );

                const remaining = current.filter(
                    item => !refreshedIds.has(item.id)
                );

                return [
                    ...refreshed,
                    ...remaining
                ];
            });

        } catch (err) {
            console.error("SignalR send message error:", err);
            setError(
                err.message || t.messageError
            );
        } finally {
            setSending(false);
        }
    };

    const handleKeyDown = event => {
        if (
            event.key === "Enter" &&
            !event.shiftKey
        ) {
            event.preventDefault();
            handleSendMessage();
        }
    };

    const selectConversation = conversationId => {
        setSelectedConversationId(conversationId);
        setMessage("");
        setMessagesReloadKey(current => current + 1);
    };

    const categories = [
        {
            value: "Professor",
            label: t.professors
        },
        {
            value: "Staff",
            label: t.staff
        },
        {
            value: "Student",
            label: t.students
        }
    ];

    return (
        <div
            className="chat-page"
            dir={isArabic ? "rtl" : "ltr"}
        >
            <div className="chat-container">
                <aside className="chat-sidebar">
                    <div className="chat-sidebar-header">
                        <h1>{t.messages}</h1>
                        <button
                            type="button"
                            className="new-chat-button"
                            onClick={openNewChat}
                        >
                            {t.newChat}
                        </button>
                    </div>

                    <div className="chat-search">
                        <Search
                            size={16}
                            strokeWidth={1.8}
                        />
                        <input
                            type="text"
                            placeholder={t.searchContacts}
                            value={conversationSearch}
                            onChange={event =>
                                setConversationSearch(
                                    event.target.value
                                )
                            }
                        />
                    </div>

                    <div
                        className="conversation-list"
                        ref={conversationListRef}
                        onScroll={handleConversationScroll}
                    >
                        {loadingConversations &&
                            conversations.length === 0 && (
                                <div className="chat-loading">
                                    <LoaderCircle
                                        className="chat-spinner"
                                        size={22}
                                    />
                                    <span>{t.loading}</span>
                                </div>
                            )}

                        {!loadingConversations &&
                            filteredConversations.length === 0 && (
                                <div className="chat-empty">
                                    {t.noConversations}
                                </div>
                            )}

                        {filteredConversations.map(conversation => (
                            <button
                                type="button"
                                key={conversation.id}
                                className={`conversation-item ${
                                    selectedConversationId === conversation.id
                                        ? "selected"
                                        : ""
                                }`}
                                onClick={() =>
                                    selectConversation(conversation.id)
                                }
                            >
                                <UserAvatar
                                    key={conversation.otherUserId}
                                    userId={conversation.otherUserId}
                                    name={conversation.otherUserName}
                                    className="conversation-avatar"
                                />

                                <div className="conversation-content">
                                    <div className="conversation-top">
                                        <strong>
                                            {conversation.otherUserName}
                                        </strong>
                                        {conversation.unreadCount > 0 && (
                                            <span className="unread-count">
                                                {conversation.unreadCount}
                                            </span>
                                        )}
                                    </div>
                                    <span className="conversation-status">
                                        {conversation.otherUserRole}
                                    </span>
                                    <p>
                                        {conversation.lastMessage || ""}
                                    </p>
                                </div>
                            </button>
                        ))}

                        {loadingMore && (
                            <div className="chat-loading-more">
                                {t.loadingMore}
                            </div>
                        )}
                    </div>
                </aside>

                <section className="chat-main">
                    {selectedConversation ? (
                        <>
                            <header className="chat-header">
                                <div className="chat-person">
                                    <UserAvatar
                                        key={selectedConversation.otherUserId}
                                        userId={selectedConversation.otherUserId}
                                        name={selectedConversation.otherUserName}
                                        className="chat-person-avatar"
                                    />
                                    <div>
                                        <h2>
                                            {selectedConversation.otherUserName}
                                        </h2>
                                        <span>
                                            {selectedConversation.otherUserRole}
                                        </span>
                                    </div>
                                </div>
                            </header>

                            <div
                                className="messages-area"
                                ref={messagesAreaRef}
                            >
                                {loadingMessages && (
                                    <div className="chat-loading">
                                        <LoaderCircle
                                            className="chat-spinner"
                                            size={22}
                                        />
                                        <span>{t.loadingMessages}</span>
                                    </div>
                                )}

                                {!loadingMessages &&
                                    messages.length === 0 && (
                                        <div className="chat-empty">
                                            {t.noMessages}
                                        </div>
                                    )}

                                {!loadingMessages &&
                                    messages.map(item => {
                                        const isMine =
                                            item.senderId === currentUserId;

                                        return (
                                            <div
                                                key={item.id}
                                                className={`message-row ${
                                                    isMine ? "sent" : "received"
                                                }`}
                                            >
                                                <div className="message-bubble">
                                                    <p>{item.content}</p>
                                                    <span>
                                                        {formatMessageTime(
                                                            item.createdAt,
                                                            language
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>

                            <div className="message-input-area">
                                <input
                                    type="text"
                                    placeholder={t.typeMessage}
                                    value={message}
                                    onChange={event =>
                                        setMessage(event.target.value)
                                    }
                                    onKeyDown={handleKeyDown}
                                    disabled={sending}
                                />
                                <button
                                    type="button"
                                    className="send-message-button"
                                    onClick={handleSendMessage}
                                    disabled={
                                        sending ||
                                        !message.trim()
                                    }
                                    aria-label="Send message"
                                >
                                    {sending ? (
                                        <LoaderCircle
                                            className="chat-spinner"
                                            size={19}
                                        />
                                    ) : (
                                        <Send
                                            size={20}
                                            strokeWidth={1.8}
                                        />
                                    )}
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="chat-no-selection">
                            <MessageSquarePlus size={42} />
                            <p>{t.selectConversation}</p>
                        </div>
                    )}
                </section>
            </div>

            {error && (
                <div
                    className="chat-error"
                    role="alert"
                >
                    <span>{error}</span>
                    <button
                        type="button"
                        onClick={() => setError("")}
                        aria-label={t.close}
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {showNewChat && (
                <div
                    className="new-chat-overlay"
                    onMouseDown={event => {
                        if (event.target === event.currentTarget) {
                            setShowNewChat(false);
                        }
                    }}
                >
                    <div
                        className="new-chat-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="new-chat-title"
                    >
                        <div className="new-chat-modal-header">
                            <h2 id="new-chat-title">
                                {t.newChat}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setShowNewChat(false)}
                                aria-label={t.close}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="new-chat-categories">
                            {categories.map(category => (
                                <button
                                    type="button"
                                    key={category.value}
                                    className={
                                        activeCategory === category.value
                                            ? "active"
                                            : ""
                                    }
                                    onClick={() =>
                                        setActiveCategory(category.value)
                                    }
                                >
                                    {category.label}
                                </button>
                            ))}
                        </div>

                        <div className="new-chat-search">
                            <Search size={17} />
                            <input
                                type="text"
                                placeholder={t.searchUsers}
                                value={userSearch}
                                onChange={event =>
                                    handleUserSearch(event.target.value)
                                }
                                autoFocus
                            />
                        </div>

                        <div className="new-chat-users">
                            {loadingUsers && (
                                <div className="chat-loading">
                                    <LoaderCircle
                                        className="chat-spinner"
                                        size={22}
                                    />
                                    <span>{t.loading}</span>
                                </div>
                            )}

                            {!loadingUsers &&
                                filteredUsers.length === 0 && (
                                    <div className="chat-empty">
                                        {t.noUsers}
                                    </div>
                                )}

                            {!loadingUsers &&
                                filteredUsers.map(user => (
                                    <button
                                        type="button"
                                        className="new-chat-user"
                                        key={user.id}
                                        disabled={creatingConversation}
                                        onClick={() =>
                                            handleCreateConversation(user)
                                        }
                                    >
                                        <UserAvatar
                                            key={user.id}
                                            userId={user.id}
                                            name={user.fullName}
                                            className="conversation-avatar"
                                        />
                                        <div className="new-chat-user-info">
                                            <strong>
                                                {user.fullName}
                                            </strong>
                                            <span>
                                                {user.email}
                                            </span>
                                            <small>
                                                {user.department}
                                            </small>
                                        </div>
                                        {creatingConversation && (
                                            <LoaderCircle
                                                className="chat-spinner"
                                                size={18}
                                            />
                                        )}
                                    </button>
                                ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Chat;