import { useState } from 'react';
import {
  Search,
  Send,
} from 'lucide-react';
import './Chat.css';

const initialConversations = [
  {
    id: 1,
    name: 'Professor Ahmed Ali',
    initials: 'PA',
    status: 'Online',
    preview: "Hello Eman, I've reviewed your project.",
    unread: 1,
    messages: [
      {
        id: 1,
        sender: 'other',
        text: "Hello Eman, I've reviewed your project proposal. It looks solid. Can we discuss the methodology tomorrow at 11 AM?",
        time: '10:42 AM',
      },
      {
        id: 2,
        sender: 'me',
        text: "Yes, Professor. Tomorrow at 11 AM works for me. I'll be ready.",
        time: '10:45 AM',
      },
      {
        id: 3,
        sender: 'other',
        text: 'Great. See you then. The link is in the calendar invite.',
        time: '10:47 AM',
      },
    ],
  },
  {
    id: 2,
    name: 'Dr. Sarah Johnson',
    initials: 'DS',
    status: 'Online',
    preview: 'See you tomorrow. The link is in...',
    unread: 2,
    messages: [
      {
        id: 1,
        sender: 'other',
        text: 'Hi Eman, are you available tomorrow?',
        time: '9:30 AM',
      },
      {
        id: 2,
        sender: 'me',
        text: 'Yes, I should be available.',
        time: '9:35 AM',
      },
    ],
  },
  {
    id: 3,
    name: 'Study Group: CS301',
    initials: 'SG',
    status: 'Online',
    preview: 'See you tomorrow. The link is in...',
    unread: 3,
    messages: [
      {
        id: 1,
        sender: 'other',
        text: 'Guys, are we meeting tomorrow for CS301?',
        time: '8:20 AM',
      },
      {
        id: 2,
        sender: 'me',
        text: 'Yes, I think 2 PM works for everyone.',
        time: '8:25 AM',
      },
    ],
  },
  {
    id: 4,
    name: 'Fatima Hassan',
    initials: 'FH',
    status: 'Online',
    preview: 'See you tomorrow. The link is in...',
    unread: 4,
    messages: [
      {
        id: 1,
        sender: 'other',
        text: 'Hey! Did you finish the assignment?',
        time: 'Yesterday',
      },
    ],
  },
  {
    id: 5,
    name: 'Khaled Omar',
    initials: 'KO',
    status: 'Online',
    preview: 'See you tomorrow. The link is in...',
    unread: 5,
    messages: [
      {
        id: 1,
        sender: 'other',
        text: 'I sent you the notes from yesterday.',
        time: 'Yesterday',
      },
    ],
  },
  {
    id: 6,
    name: 'Omar Badr',
    initials: 'OB',
    status: 'Online',
    preview: 'See you tomorrow. The link is in...',
    unread: 6,
    messages: [
      {
        id: 1,
        sender: 'other',
        text: 'Let me know when you are free.',
        time: 'Yesterday',
      },
    ],
  },
];

const fakeReplies = [
  'Sure, that sounds good.',
  'Okay, I will check that and get back to you.',
  'Sounds great! Thank you.',
  'Yes, I understand. I will take care of it.',
  'Perfect. I will let you know once I have an update.',
  'Alright, see you then.',
];

function Chat() {
  const [conversations, setConversations] = useState(initialConversations);

  const [selectedConversationId, setSelectedConversationId] = useState(1);

  const [searchTerm, setSearchTerm] = useState('');

  const [message, setMessage] = useState('');

  const selectedConversation =
    conversations.find(
      (conversation) =>
        conversation.id === selectedConversationId
    );

  const filteredConversations =
    conversations.filter((conversation) =>
      conversation.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );

  const selectConversation = (conversationId) => {
    setSelectedConversationId(conversationId);

    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              unread: 0,
            }
          : conversation
      )
    );
  };

  const sendMessage = () => {
    const trimmedMessage =
      message.trim();

    if (!trimmedMessage) {
      return;
    }

    const userMessage = {
      id: Date.now(),
      sender: 'me',
      text: trimmedMessage,
      time: new Date().toLocaleTimeString(
        [],
        {
          hour: 'numeric',
          minute: '2-digit',
        }
      ),
    };

    setConversations((current) =>
      current.map((conversation) =>
        conversation.id ===
        selectedConversationId
          ? {
              ...conversation,
              preview: trimmedMessage,
              messages: [
                ...conversation.messages,
                userMessage,
              ],
            }
          : conversation
      )
    );

    setMessage('');

    setTimeout(() => {
      const randomReply =
        fakeReplies[
          Math.floor(
            Math.random() *
              fakeReplies.length
          )
        ];

      const fakeMessage = {
        id: Date.now() + 1,
        sender: 'other',
        text: randomReply,
        time: new Date().toLocaleTimeString(
          [],
          {
            hour: 'numeric',
            minute: '2-digit',
          }
        ),
      };

      setConversations((current) =>
        current.map((conversation) =>
          conversation.id ===
          selectedConversationId
            ? {
                ...conversation,
                preview: randomReply,
                messages: [
                  ...conversation.messages,
                  fakeMessage,
                ],
              }
            : conversation
        )
      );
    }, 1000);
  };

  const handleKeyDown = (event) => {
    if (
      event.key === 'Enter' &&
      !event.shiftKey
    ) {
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="chat-page">
      <div className="chat-container">
        <aside className="chat-sidebar">
          <div className="chat-sidebar-header">
            <h1>
              Messages
            </h1>

            <button
              type="button"
              className="new-chat-button"
            >
              New Chat
            </button>
          </div>

          <div className="chat-search">
            <Search
              size={16}
              strokeWidth={1.8}
            />

            <input
              type="text"
              placeholder="Search for contacts"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(
                  event.target.value
                )
              }
            />
          </div>

          <div className="conversation-list">
            {filteredConversations.map(
              (conversation) => (
                <button
                  type="button"
                  key={conversation.id}
                  className={`conversation-item ${
                    selectedConversationId ===
                    conversation.id
                      ? 'selected'
                      : ''
                  }`}
                  onClick={() =>
                    selectConversation(
                      conversation.id
                    )
                  }
                >
                  <div className="conversation-avatar">
                    {conversation.initials}
                  </div>

                  <div className="conversation-content">
                    <div className="conversation-top">
                      <strong>
                        {conversation.name}
                      </strong>

                      {conversation.unread >
                        0 && (
                        <span className="unread-count">
                          {conversation.unread}
                        </span>
                      )}
                    </div>

                    <span className="conversation-status">
                      {conversation.status}
                    </span>

                    <p>
                      {conversation.preview}
                    </p>
                  </div>
                </button>
              )
            )}
          </div>
        </aside>

        <section className="chat-main">
          <header className="chat-header">
            <div className="chat-person">
              <div className="chat-person-avatar">
                {selectedConversation.initials}
              </div>

              <div>
                <h2>
                  {selectedConversation.name}
                </h2>

                <span>
                  {selectedConversation.status}
                </span>
              </div>
            </div>

          </header>

          <div className="messages-area">
            {selectedConversation.messages.map(
              (item) => (
                <div
                  key={item.id}
                  className={`message-row ${
                    item.sender === 'me'
                      ? 'sent'
                      : 'received'
                  }`}
                >
                  <div className="message-bubble">
                    <p>
                      {item.text}
                    </p>

                    <span>
                      {item.time}
                    </span>
                  </div>
                </div>
              )
            )}
          </div>

          <div className="message-input-area">
            <input
              type="text"
              placeholder="Type your message here..."
              value={message}
              onChange={(event) =>
                setMessage(
                  event.target.value
                )
              }
              onKeyDown={handleKeyDown}
            />

            <button
              type="button"
              className="send-message-button"
              onClick={sendMessage}
              aria-label="Send message"
            >
              <Send
                size={20}
                strokeWidth={1.8}
              />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Chat;