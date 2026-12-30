import { useEffect, useState } from "react";
import api from "../api/axios";
import ChatBox from "../components/ChatBox";
import { useAppSelector } from "../store/hooks";
import {
  HiChat,
  HiSearch,
  HiUserCircle,
  HiPlus,
  HiX,
  HiInbox
} from "react-icons/hi";

export default function Chat() {
  const myId = useAppSelector((state) => state.auth.user?._id);
  const [chats, setChats] = useState<any[]>([]);
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showNewChat, setShowNewChat] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        
        const { data } = await api.get("/chats");
        setChats(data.chats || []);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    })();
  }, []);

  const startChat = async (participantId: string) => {
    try {
      const { data } = await api.post("/chats/find-or-create", { participantId });
      setActiveChat(data.chat._id);
      setChats((s) => [data.chat, ...s.filter((c) => c._id !== data.chat._id)]);
      setShowNewChat(false);
      setSearchQuery("");
      setUsers([]);
    } catch (err) {
      console.error(err);
    }
  };

  const searchMentors = async (q: string) => {
    setSearchQuery(q);
    if (!q || q.trim().length < 2) {
      setUsers([]);
      return;
    }
    
    try {
      const { data } = await api.get("/users/search", { params: { role: "any", name: q.trim() } });
      setUsers(data.mentors || []);
    } catch (err) {
      console.error(err);
      setUsers([]);
    }
  };

  return (
    <div className="page-container">
      <div className="glass-card overflow-hidden flex flex-col h-[calc(100vh-12rem)]">
        <div className="flex h-full">
          {/* Sidebar */}
          <div className="w-80 border-r border-ink/10 flex flex-col bg-white/30">
            {/* Sidebar Header */}
            <div className="p-5 border-b border-ink/10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-headline-md flex items-center gap-2">
                  <HiChat className="w-6 h-6 text-sage" />
                  Messages
                </h2>
                <button
                  onClick={() => setShowNewChat(!showNewChat)}
                  className="p-2 rounded-xl hover:bg-white/60 transition-colors"
                  title="New chat"
                >
                  {showNewChat ? (
                    <HiX className="w-5 h-5 text-ink/70" />
                  ) : (
                    <HiPlus className="w-5 h-5 text-ink/70" />
                  )}
                </button>
              </div>

              {/* New Chat Search */}
              {showNewChat && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 glass-card-subtle px-3 py-2">
                    <HiSearch className="w-4 h-4 text-ink/40" />
                    <input
                      placeholder="Search users..."
                      className="flex-1 bg-transparent border-none outline-none text-sm placeholder:text-ink/40"
                      value={searchQuery}
                      onChange={(e) => searchMentors(e.target.value)}
                      autoFocus
                    />
                  </div>
                  
                  {/* Search Results */}
                  {searchQuery && (
                    <div className="max-h-48 overflow-y-auto space-y-1">
                      {users.length === 0 ? (
                        <p className="text-xs text-ink/50 text-center py-4">
                          {searchQuery.length < 2 ? "Type to search..." : "No users found"}
                        </p>
                      ) : (
                        users.map((u) => (
                          <button
                            key={u._id}
                            className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-white/60 transition-colors text-left"
                            onClick={() => startChat(u._id)}
                          >
                            <div className="w-10 h-10 rounded-full bg-gradient-sage flex items-center justify-center font-semibold text-white text-sm flex-shrink-0">
                              {u.name?.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-ink truncate">{u.name}</p>
                                                          </div>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Chat List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {loading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="p-3 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="skeleton w-12 h-12 rounded-full" />
                        <div className="flex-1">
                          <div className="skeleton h-4 w-32 mb-2" />
                          <div className="skeleton h-3 w-full" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : chats.length === 0 ? (
                <div className="text-center py-12">
                  <HiInbox className="w-12 h-12 mx-auto mb-3 text-ink/30" />
                  <p className="text-sm text-ink/50">No conversations yet</p>
                  <p className="text-xs text-ink/40 mt-1">Start a new chat to get talking</p>
                </div>
              ) : (
                chats.map((c) => (
                  <button
                    key={c._id}
                    className={`w-full flex items-start gap-3 p-3 rounded-xl transition-all text-left ${
                      activeChat === c._id
                        ? "bg-white/80 shadow-float"
                        : "hover:bg-white/50"
                    }`}
                    onClick={() => setActiveChat(c._id)}
                  >
                    <div className="w-12 h-12 rounded-full bg-gradient-tomato flex items-center justify-center font-semibold text-white text-sm flex-shrink-0">
                      <HiUserCircle className="w-8 h-8" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-medium text-ink truncate">
                          {c.participants?.find((p: any) => p._id !== myId)?.name ?? "Chat"}
                        </p>
                        {c.lastMessageAt && (
                          <span className="text-xs text-ink/40 flex-shrink-0 ml-2">
                            {new Date(c.lastMessageAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-ink/60 truncate">
                        {c.lastMessage || "No messages yet"}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 flex flex-col bg-white/20">
            {activeChat ? (
              <ChatBox chatId={activeChat} />
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <HiChat className="w-16 h-16 mx-auto mb-4 text-ink/20" />
                  <p className="text-headline-md text-ink/60 mb-2">Select a chat</p>
                  <p className="text-sm text-ink/40">
                    Choose a conversation from the sidebar to start messaging
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
