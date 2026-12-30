import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import api from "../api/axios";
import { store } from "../store/store";
import { HiExclamation, HiFlag } from "react-icons/hi";
import ReportUserModal from "./ReportUserModal";

export default function ChatBox({ chatId }: { chatId: string | null }) {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [blockedWarning, setBlockedWarning] = useState("");
  const [reportModal, setReportModal] = useState<{
    userId: string;
    userName: string;
    messageId: string;
    content: string;
  } | null>(null);
  const socketRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  useEffect(() => {
    if (!chatId) return;

    const token = store.getState().auth.accessToken;
    const socketUrl =
      import.meta.env.VITE_API_URL ||
      (import.meta.env.DEV ? window.location.origin : "https://eduswap-server-h9jb.onrender.com");
    const socket = io(socketUrl, {
      auth: { token },
      autoConnect: true,
    });
    socketRef.current = socket;

    socket.emit("chat:join", { chatId });

    socket.on("chat:message", (msg: any) => {
      if (msg.chat === chatId) setMessages((m) => [...m, msg]);
    });

    (async () => {
      const { data } = await api.get(`/chats/${chatId}/messages`);
      setMessages(data.messages || []);
    })();

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatId]);

  const send = async () => {
    if (!chatId || !input.trim() || !socketRef.current) return;

    const messageContent = input.trim();

    try {
      // Check content for abusive language before sending
      const moderationCheck = await api.post("/moderation/check-content", {
        text: messageContent,
        contentType: "message",
      });

      if (!moderationCheck.data.allowed) {
        // Message blocked
        setBlockedWarning(moderationCheck.data.message);
        setInput(""); // Clear the offensive message
        
        // Clear warning after 5 seconds
        setTimeout(() => setBlockedWarning(""), 5000);
        
        if (moderationCheck.data.blocked) {
          // User is blocked, force logout
          setTimeout(() => {
            alert("Your account has been blocked due to inappropriate content. Please contact support.");
            window.location.href = "/login";
          }, 2000);
        }
        return;
      }

      // Message approved, send it
      socketRef.current.emit("chat:message", { 
        chatId, 
        content: moderationCheck.data.censoredText || messageContent 
      });
      setInput("");
      setBlockedWarning("");
    } catch (error: any) {
      console.error("Message moderation error:", error);
      // If moderation fails, don't send the message for safety
      alert("Unable to send message. Please try again.");
    }
  };

  const handleReport = (message: any) => {
    setReportModal({
      userId: message.sender._id,
      userName: message.sender.name,
      messageId: message._id,
      content: message.content,
    });
  };

  const currentUserId = store.getState().auth.user?._id;

  return (
    <div className="flex flex-col h-full">
      {/* Warning Banner */}
      {blockedWarning && (
        <div className="bg-tomato/10 border-l-4 border-tomato p-4 flex items-start gap-3">
          <HiExclamation className="w-5 h-5 text-tomato flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-tomato">Message Blocked</p>
            <p className="text-xs text-tomato/80 mt-1">{blockedWarning}</p>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-auto p-4 space-y-3">
        {messages.map((m) => {
          const isOwnMessage = m.sender?._id === currentUserId;
          
          return (
            <div
              key={m._id || Math.random()}
              className={`flex gap-3 ${isOwnMessage ? "flex-row-reverse" : ""}`}
            >
              {/* Avatar */}
              <div className="w-8 h-8 rounded-full bg-gradient-sage flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                {m.sender?.name?.charAt(0).toUpperCase() || "?"}
              </div>

              {/* Message Content */}
              <div className={`flex-1 max-w-[70%] ${isOwnMessage ? "items-end" : ""}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-ink/70">
                    {m.sender?.name || "Unknown"}
                  </span>
                  <span className="text-xs text-ink/40">
                    {new Date(m.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                <div
                  className={`p-3 rounded-2xl ${
                    isOwnMessage
                      ? "bg-sage text-white rounded-br-sm"
                      : "glass-card-subtle rounded-bl-sm"
                  }`}
                >
                  <p className="text-sm">{m.content}</p>
                </div>

                {/* Report Button (only for other users' messages) */}
                {!isOwnMessage && (
                  <button
                    onClick={() => handleReport(m)}
                    className="mt-1 text-xs text-ink/40 hover:text-tomato flex items-center gap-1 transition-colors"
                  >
                    <HiFlag className="w-3 h-3" />
                    Report
                  </button>
                )}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-ink/5">
        <div className="flex gap-2">
          <input
            className="flex-1 input-glass"
            placeholder="Type a message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
          />
          <button 
            className="btn-primary px-6"
            onClick={send}
            disabled={!input.trim()}
          >
            Send
          </button>
        </div>
        <p className="text-xs text-ink/50 mt-2">
          🛡️ Messages are monitored for inappropriate content. Abusive language will be reported.
        </p>
      </div>

      {/* Report Modal */}
      {reportModal && (
        <ReportUserModal
          reportedUserId={reportModal.userId}
          reportedUserName={reportModal.userName}
          contentType="message"
          contentId={reportModal.messageId}
          content={reportModal.content}
          onClose={() => setReportModal(null)}
          onSuccess={() => {
            setReportModal(null);
            alert("User reported successfully. Thank you for keeping EduSwap safe!");
          }}
        />
      )}
    </div>
  );
}
