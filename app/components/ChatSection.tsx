'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useProfile } from '../context/ProfileContext';
import { playClick } from '../lib/sounds';

// ── Web Speech API types (built into modern browsers, not in TS lib by default) ──
interface SpeechRecognition extends EventTarget {
  abort(): void;
  start(): void;
  stop(): void;
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: ((event: Event) => void) | null;
  onend: ((event: Event) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  isFinal: boolean;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  length: number;
  isFinal: boolean;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

interface Message {
  id: string;
  from: string;
  fromEmoji: string;
  to: string;
  text: string;
  timestamp: string;
}

// ── Config ────────────────────────────────────────────────────────────────────
const ALL_USERS: Record<string, { emoji: string; color: string; glow: string }> = {
  ayank:  { emoji: '⛏️', color: 'from-cyan-600/40 to-sky-700/40',      glow: '#06b6d4' },
  eeshan: { emoji: '🚀', color: 'from-violet-600/40 to-purple-700/40', glow: '#a855f7' },
  arya:   { emoji: '🌸', color: 'from-emerald-600/40 to-teal-700/40',  glow: '#10b981' },
  ayaan:  { emoji: '🦅', color: 'from-sky-600/40 to-blue-700/40',      glow: '#0ea5e9' },
};

const USER_ORDER: string[] = ['ayank', 'eeshan', 'arya', 'ayaan'];

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDate(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ── Filter messages for a conversation ───────────────────────────────────────
function filterMessages(messages: Message[], me: string, tab: string): Message[] {
  if (tab === 'all') {
    return messages.filter(m => m.to === 'all');
  }
  // DM: show messages where I'm sender or recipient
  return messages.filter(
    m =>
      (m.from === me && m.to === tab) ||
      (m.from === tab && m.to === me),
  );
}

// ── Group by date ─────────────────────────────────────────────────────────────
function groupByDate(messages: Message[]) {
  const groups: { date: string; messages: Message[] }[] = [];
  messages.forEach(msg => {
    const date = formatDate(msg.timestamp);
    const last = groups[groups.length - 1];
    if (last && last.date === date) {
      last.messages.push(msg);
    } else {
      groups.push({ date, messages: [msg] });
    }
  });
  return groups;
}

// ── Unread count for a tab ────────────────────────────────────────────────────
function unreadCount(messages: Message[], me: string, tab: string, lastSeen: number): number {
  return filterMessages(messages, me, tab).filter(
    m => new Date(m.timestamp).getTime() > lastSeen && m.from !== me,
  ).length;
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function ChatSection() {
  const { profile, isAdmin, getProfilePicture } = useProfile();
  const me = profile?.id ?? '';

  const [messages, setMessages] = useState<Message[]>([]);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Track when user last viewed each tab to compute unread badges
  const [lastSeen, setLastSeen] = useState<Record<string, number>>({});
  const [hoveredMessageId, setHoveredMessageId] = useState<string | null>(null);

  // ── Voice-to-text state ──
  const [listening, setListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [interimText, setInterimText] = useState('');
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isFirstLoad = useRef(true);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch('/api/messages');
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch {
      // silently ignore polling errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMessages();
    pollRef.current = setInterval(fetchMessages, 5000);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [fetchMessages]);

  // ── Voice recognition setup ───────────────────────────────────────────────
  useEffect(() => {
    const SR = typeof window !== 'undefined'
      ? (window.SpeechRecognition || window.webkitSpeechRecognition)
      : null;
    if (SR) setVoiceSupported(true);
  }, []);

  const toggleListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;

    if (listening) {
      recognitionRef.current?.stop();
      return;
    }

    const recognition = new SR();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setListening(true);
      setInterimText('');
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = '';
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript;
        } else {
          interim += transcript;
        }
      }
      if (final) {
        setText(prev => (prev ? prev + ' ' + final : final).trim());
        setInterimText('');
      } else {
        setInterimText(interim);
      }
    };

    recognition.onerror = () => {
      setListening(false);
      setInterimText('');
    };

    recognition.onend = () => {
      setListening(false);
      setInterimText('');
      inputRef.current?.focus();
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  // Scroll ONLY the messages container when messages change (not the whole page)
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    // On first load snap instantly; after that smooth scroll
    container.scrollTo({ top: container.scrollHeight, behavior: isFirstLoad.current ? 'instant' : 'smooth' });
    isFirstLoad.current = false;
  }, [messages, activeTab]);

  // Mark tab as seen when switching
  const switchTab = (tab: string) => {
    playClick();
    setActiveTab(tab);
    setLastSeen(prev => ({ ...prev, [tab]: Date.now() }));
    isFirstLoad.current = true; // snap scroll on tab switch
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !profile || sending) return;

    playClick();
    setSending(true);
    setError('');

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: profile.id,
          fromEmoji: profile.emoji,
          to: activeTab,
          text: text.trim(),
        }),
      });

      if (res.ok) {
        const newMsg = await res.json();
        setMessages(prev => [...prev, newMsg]);
        setText('');
        inputRef.current?.focus();
      } else {
        setError('Could not send. Try again!');
      }
    } catch {
      setError('Could not send. Try again!');
    } finally {
      setSending(false);
    }
  };

  const deleteMessage = async (messageId: string) => {
    try {
      const res = await fetch('/api/messages', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: messageId }),
      });

      if (res.ok) {
        setMessages(prev => prev.filter(m => m.id !== messageId));
        playClick();
      } else {
        setError('Could not delete message');
      }
    } catch {
      setError('Could not delete message');
    }
  };

  const myColors = ALL_USERS[me] ?? ALL_USERS.ayank;
  const visible = filterMessages(messages, me, activeTab);
  const grouped = groupByDate(visible);

  // Tabs: Everyone + other 3 users
  const tabs = [
    { id: 'all', label: 'Everyone', emoji: '💬' },
    ...USER_ORDER.filter(u => u !== me).map(u => ({
      id: u,
      label: capitalize(u),
      emoji: ALL_USERS[u]?.emoji ?? '⭐',
    })),
  ];

  return (
    <section id="chat" className="relative py-20 px-4">
      {/* Section header */}
      <div className="max-w-3xl mx-auto mb-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white/70 text-sm font-medium mb-4">
            <span>💬</span> <span>Friend Zone</span>
          </div>
          <h2
            className="text-4xl md:text-6xl font-black mb-4"
            style={{
              fontFamily: 'var(--font-display)',
              background: `linear-gradient(135deg, ${myColors.glow}, #fff)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Messages
          </h2>
          <p className="text-white/60 text-lg max-w-xl mx-auto">
            Chat with the squad or send a private message!
          </p>
        </motion.div>
      </div>

      {/* Chat box */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.2 }}
        className="max-w-3xl mx-auto"
      >
        <div
          className="rounded-3xl border border-white/10 overflow-hidden shadow-2xl flex flex-col"
          style={{ background: 'rgba(10, 5, 40, 0.88)', backdropFilter: 'blur(24px)', minHeight: 520 }}
        >
          {/* ── Header ── */}
          <div
            className="flex items-center gap-3 px-6 py-4 border-b border-white/10 flex-shrink-0"
            style={{ background: 'rgba(255,255,255,0.04)' }}
          >
            <div className="flex -space-x-2">
              {USER_ORDER.map((u, i) => {
                const profilePic = getProfilePicture(u as any);
                return (
                  <div key={i} className="relative group">
                    {profilePic ? (
                      <img
                        src={profilePic}
                        alt={u}
                        className="w-9 h-9 rounded-full border-2 border-white/20 object-cover"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-white/10 border-2 border-white/20 flex items-center justify-center text-base">
                        {ALL_USERS[u]?.emoji}
                      </div>
                    )}
                    <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 border border-white/20 rounded-lg px-2 py-1 text-xs text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      {u}
                    </div>
                  </div>
                );
              })}
            </div>
            <div>
              <p className="text-white font-bold text-sm">Ayank&apos;s Squad</p>
              <p className="text-white/40 text-xs">Ayank · Eeshan · Arya · Ayaan</p>
            </div>
            <div className="ml-auto flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-emerald-400 text-xs font-medium">Live</span>
              {isAdmin && (
                <span className="ml-2 px-2.5 py-0.5 rounded-full bg-red-500/20 border border-red-500/30 text-red-300 text-xs font-semibold">
                  👑 Admin
                </span>
              )}
            </div>
          </div>

          {/* ── Tabs ── */}
          <div className="flex gap-1 px-3 py-2 border-b border-white/10 overflow-x-auto flex-shrink-0" style={{ background: 'rgba(255,255,255,0.02)' }}>
            {tabs.map(tab => {
              const isActive = activeTab === tab.id;
              const badge = me ? unreadCount(messages, me, tab.id, lastSeen[tab.id] ?? 0) : 0;
              return (
                <button
                  key={tab.id}
                  onClick={() => switchTab(tab.id)}
                  className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex-shrink-0 ${
                    isActive
                      ? 'text-white'
                      : 'text-white/40 hover:text-white/70 hover:bg-white/5'
                  }`}
                  style={isActive ? { background: `linear-gradient(135deg, ${myColors.glow}33, ${myColors.glow}1a)`, border: `1px solid ${myColors.glow}55` } : {}}
                >
                  <span>{tab.emoji}</span>
                  <span>{tab.id === 'all' ? 'Everyone' : tab.label}</span>
                  {badge > 0 && (
                    <span
                      className="ml-0.5 w-4 h-4 rounded-full text-[10px] font-black flex items-center justify-center text-white"
                      style={{ background: myColors.glow }}
                    >
                      {badge > 9 ? '9+' : badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* ── Conversation label ── */}
          <div className="px-5 py-2 border-b border-white/5 flex-shrink-0">
            <p className="text-white/30 text-xs">
              {activeTab === 'all'
                ? '📢 Everyone can see these messages'
                : `🔒 Private conversation with ${capitalize(activeTab)} — only you two can see this`}
            </p>
          </div>

          {/* ── Messages area ── */}
          <div
            ref={messagesContainerRef}
            className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-1"
            style={{ minHeight: 0, maxHeight: 340, scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.1) transparent' }}
          >
            {loading ? (
              <div className="flex-1 flex items-center justify-center py-10">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white/70"
                />
              </div>
            ) : visible.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 text-center py-12">
                <div className="text-5xl">{activeTab === 'all' ? '💬' : ALL_USERS[activeTab]?.emoji}</div>
                <p className="text-white/50 font-medium">No messages yet!</p>
                <p className="text-white/30 text-sm">
                  {activeTab === 'all'
                    ? 'Be the first to say something to the squad ✨'
                    : `Start a private chat with ${capitalize(activeTab)}!`}
                </p>
              </div>
            ) : (
              <>
                {grouped.map(group => (
                  <div key={group.date}>
                    {/* Date separator */}
                    <div className="flex items-center gap-3 my-3">
                      <div className="flex-1 h-px bg-white/10" />
                      <span className="text-white/30 text-xs font-medium px-2">{group.date}</span>
                      <div className="flex-1 h-px bg-white/10" />
                    </div>

                    {group.messages.map((msg, i) => {
                      const isMe = msg.from === me;
                      const senderColors = ALL_USERS[msg.from] ?? ALL_USERS.ayank;
                      const prev = group.messages[i - 1];
                      const showSender = !prev || prev.from !== msg.from;
                      const profilePicture = getProfilePicture(msg.from as any);

                      return (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, y: 8, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: 0.2 }}
                          className={`flex gap-2 mb-1 group ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
                          onMouseEnter={() => setHoveredMessageId(msg.id)}
                          onMouseLeave={() => setHoveredMessageId(null)}
                        >
                          {/* Avatar with profile picture */}
                          {showSender ? (
                            <div className="flex-shrink-0 mt-auto relative">
                              {profilePicture ? (
                                <img
                                  src={profilePicture}
                                  alt={msg.from}
                                  className="w-8 h-8 rounded-full border border-white/20 object-cover"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-sm flex-shrink-0">
                                  {msg.fromEmoji}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="w-8 flex-shrink-0" />
                          )}

                          {/* Bubble with delete button */}
                          <div className={`max-w-[72%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                            {showSender && (
                              <span
                                className={`text-xs font-semibold mb-1 ${isMe ? 'text-right' : 'text-left'}`}
                                style={{ color: senderColors.glow }}
                              >
                                {isMe ? 'You' : capitalize(msg.from)}
                              </span>
                            )}
                            <div className={`relative ${isMe ? 'flex-row-reverse' : 'flex-row'} flex gap-1.5 items-start`}>
                              <div
                                className={`px-4 py-2.5 rounded-2xl bg-gradient-to-br border text-sm text-white leading-relaxed ${senderColors.color} ${isMe ? 'rounded-tr-sm border-white/20' : 'rounded-tl-sm border-white/10'}`}
                              >
                                {msg.text}
                              </div>
                              
                              {/* Delete button (only for admin) */}
                              {isAdmin && hoveredMessageId === msg.id && (
                                <motion.button
                                  initial={{ opacity: 0, scale: 0.8 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.8 }}
                                  onClick={() => deleteMessage(msg.id)}
                                  className="mt-0.5 p-1 rounded-lg bg-red-500/20 hover:bg-red-500/40 border border-red-500/30 text-red-400 hover:text-red-300 transition-all flex-shrink-0"
                                  title="Delete message"
                                >
                                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M6 18L18 6M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                                  </svg>
                                </motion.button>
                              )}
                            </div>
                            <span className="text-white/25 text-xs mt-0.5">
                              {formatTime(msg.timestamp)}
                            </span>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                ))}
              </>
            )}
          </div>

          {/* ── Input area ── */}
          <div className="px-4 py-4 border-t border-white/10 flex-shrink-0" style={{ background: 'rgba(255,255,255,0.03)' }}>
            {/* Recipient hint */}
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-white/25 text-xs">Sending to:</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: `${myColors.glow}22`, color: myColors.glow, border: `1px solid ${myColors.glow}44` }}>
                {activeTab === 'all' ? '💬 Everyone' : `${ALL_USERS[activeTab]?.emoji} ${capitalize(activeTab)}`}
              </span>
            </div>

            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-red-400 text-xs text-center mb-2"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            {/* Voice listening indicator */}
            <AnimatePresence>
              {listening && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  className="flex items-center gap-2 mb-2 px-3 py-1.5 rounded-xl bg-red-500/10 border border-red-500/20"
                >
                  <motion.div
                    animate={{ scale: [1, 1.4, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    className="w-2 h-2 rounded-full bg-red-400"
                  />
                  <span className="text-red-300 text-xs font-medium">Listening…</span>
                  {interimText && (
                    <span className="text-white/50 text-xs italic truncate flex-1">&quot;{interimText}&quot;</span>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={sendMessage} className="flex gap-2 items-center">
              {profile?.profilePicture ? (
                <img
                  src={profile.profilePicture}
                  alt={profile.name}
                  className="w-8 h-8 rounded-full object-cover border border-white/20 flex-shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-sm flex-shrink-0">
                  {profile?.emoji ?? '⭐'}
                </div>
              )}
              <input
                ref={inputRef}
                type="text"
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder={
                  listening
                    ? 'Speak now…'
                    : activeTab === 'all'
                    ? `Say something to everyone, ${profile?.name ?? 'explorer'}...`
                    : `Private message to ${capitalize(activeTab)}...`
                }
                maxLength={500}
                disabled={sending}
                className="flex-1 bg-white/10 border border-white/20 rounded-2xl px-4 py-2.5 text-white placeholder-white/30 text-sm focus:outline-none focus:border-white/40 transition-all disabled:opacity-50"
              />

              {/* Mic button — only shown when browser supports it */}
              {voiceSupported && (
                <motion.button
                  type="button"
                  onClick={toggleListening}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.92 }}
                  title={listening ? 'Stop recording' : 'Voice to text'}
                  className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all border"
                  style={
                    listening
                      ? { background: 'rgba(239,68,68,0.2)', borderColor: 'rgba(239,68,68,0.5)', color: '#f87171' }
                      : { background: 'rgba(255,255,255,0.07)', borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.5)' }
                  }
                >
                  {listening ? (
                    /* Stop icon */
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                      <rect x="6" y="6" width="12" height="12" rx="2" />
                    </svg>
                  ) : (
                    /* Mic icon */
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                      <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.93V20H9v2h6v-2h-2v-2.07A7 7 0 0 0 19 11h-2z"/>
                    </svg>
                  )}
                </motion.button>
              )}

              {/* Send button */}
              <motion.button
                type="submit"
                disabled={!text.trim() || sending}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0 disabled:opacity-40 transition-all"
                style={{ background: `linear-gradient(135deg, ${myColors.glow}, #7c3aed)` }}
              >
                {sending ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                    className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white"
                  />
                ) : (
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                  </svg>
                )}
              </motion.button>
            </form>
          </div>
        </div>

        <p className="text-center text-white/25 text-xs mt-4">
          Messages are saved — everyone sees group messages when they log in 🌟
        </p>
      </motion.div>
    </section>
  );
}
