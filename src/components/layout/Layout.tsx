import React, { useEffect, useState } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import { cn } from '@/lib/utils';
import { ArrowUp, MessageCircle, X, Send } from 'lucide-react';
import { useApiQuery, useApiMutation } from '@/hooks/useApi';
import { extractList } from '@/lib/apiUtils';

interface ChatMessage {
  guid: string;
  sender_name: string;
  message: string;
  is_from_support: boolean;
  session_id: string;
}

function generateSessionId() {
  return 'sess_' + Math.random().toString(36).slice(2, 11);
}

let _sessionId: string | null = null;
function getSessionId() {
  if (!_sessionId) {
    _sessionId = generateSessionId();
  }
  return _sessionId;
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestReady, setGuestReady] = useState(false);
  const [inputMsg, setInputMsg] = useState('');
  const sessionId = getSessionId();

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const { data: chatData, refetch: refetchChat } = useApiQuery<unknown>(
    ['chat_messages', sessionId],
    '/v2/items/chat_messages',
    {},
    { enabled: chatOpen && guestReady, refetchInterval: chatOpen && guestReady ? 5000 : false }
  );
  const messages = extractList<ChatMessage>(chatData).filter(
    (m) => m.session_id === sessionId
  );

  const sendMutation = useApiMutation<unknown, Partial<ChatMessage>>({
    url: '/v2/items/chat_messages',
    method: 'POST',
    invalidateKeys: [['chat_messages', sessionId]],
  });

  const handleSend = async () => {
    const trimmed = inputMsg.trim();
    if (!trimmed) return;
    setInputMsg('');
    await sendMutation.mutateAsync({
      sender_name: guestName,
      message: trimmed,
      is_from_support: false,
      status: 'sent',
      session_id: sessionId,
    });
    refetchChat();
  };

  const handleGuestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (guestName.trim()) setGuestReady(true);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />

      {/* Scroll to top */}
      <button
        onClick={scrollToTop}
        aria-label="Наверх"
        className={cn(
          'fixed bottom-24 right-6 z-50 w-11 h-11 rounded-full bg-secondary border border-white/10 flex items-center justify-center transition-all duration-300 hover:border-accent/50 hover:bg-accent/10',
          showScrollTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
        )}
      >
        <ArrowUp className="w-5 h-5 text-muted-foreground" />
      </button>

      {/* Live Chat Widget */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
        {chatOpen && (
          <div
            className="animate-slideInRight w-80 sm:w-96 rounded-xl border border-white/10 bg-card shadow-2xl flex flex-col overflow-hidden"
            style={{ height: '480px' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-accent text-accent-foreground">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4" />
                <span className="font-semibold text-sm" style={{ fontFamily: 'var(--font-heading)' }}>
                  Поддержка BankTrust
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-xs opacity-80">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-foreground inline-block" />
                  Онлайн
                </span>
                <button onClick={() => setChatOpen(false)} className="hover:opacity-70 transition-opacity">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {!guestReady ? (
              /* Guest form */
              <form onSubmit={handleGuestSubmit} className="flex flex-col gap-3 p-4 flex-1">
                <p className="text-sm text-muted-foreground">
                  Пожалуйста, представьтесь, чтобы начать чат.
                </p>
                <input
                  type="text"
                  placeholder="Ваше имя"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  required
                  className="w-full rounded-lg border border-white/10 bg-muted px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-accent/50 transition-colors"
                />
                <input
                  type="email"
                  placeholder="Email (необязательно)"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-muted px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-accent/50 transition-colors"
                />
                <button
                  type="submit"
                  className="mt-auto w-full rounded-lg bg-accent text-accent-foreground font-semibold py-2 text-sm btn-glow transition-all"
                >
                  Начать чат
                </button>
              </form>
            ) : (
              /* Chat area */
              <>
                <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
                  {messages.length === 0 && (
                    <p className="text-xs text-muted-foreground text-center mt-8">
                      Напишите сообщение, и оператор ответит вам в ближайшее время.
                    </p>
                  )}
                  {messages.map((msg) => (
                    <div
                      key={msg.guid}
                      className={cn(
                        'max-w-[80%] rounded-xl px-3 py-2 text-sm',
                        msg.is_from_support
                          ? 'self-start bg-muted text-foreground'
                          : 'self-end bg-accent text-accent-foreground'
                      )}
                    >
                      <p className="font-semibold text-xs opacity-70 mb-0.5">
                        {msg.is_from_support ? 'Поддержка' : (msg.sender_name ?? 'Вы')}
                      </p>
                      <p>{msg.message}</p>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 p-3 border-t border-white/10">
                  <input
                    type="text"
                    value={inputMsg}
                    onChange={(e) => setInputMsg(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
                    placeholder="Введите сообщение..."
                    className="flex-1 rounded-lg border border-white/10 bg-muted px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-accent/50 transition-colors"
                  />
                  <button
                    onClick={handleSend}
                    className="w-9 h-9 rounded-lg bg-accent text-accent-foreground flex items-center justify-center hover:opacity-90 transition-opacity flex-shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Chat toggle button */}
        <button
          onClick={() => setChatOpen((v) => !v)}
          aria-label="Открыть чат"
          className="relative w-14 h-14 rounded-full bg-accent text-accent-foreground flex items-center justify-center shadow-lg btn-glow"
        >
          {chatOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <>
              <MessageCircle className="w-6 h-6" />
              <span className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-green-400 border-2 border-background animate-chatPulse" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
