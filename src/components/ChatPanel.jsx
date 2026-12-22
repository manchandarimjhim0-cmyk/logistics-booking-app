
import { useCallback, useEffect, useState } from 'react';
import { MessageCircle, Send, RefreshCw } from 'lucide-react';
import { getStoredToken } from '../services/apiClient';

const API_URL = 'http://127.0.0.1:4000/api';

export default function ChatPanel({ bookingId, currentUserId }) {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const getHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getStoredToken()}`,
  });

  const loadMessages = useCallback(async () => {
    if (!bookingId) return;

    try {
      const response = await fetch(
        `${API_URL}/chat/${bookingId}/messages`,
        { headers: getHeaders() }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Could not load messages.');
      }

      setMessages(data.messages || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load chat.');
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    loadMessages();

    const interval = setInterval(loadMessages, 3000);
    return () => clearInterval(interval);
  }, [loadMessages]);

  async function handleSend(event) {
    event.preventDefault();

    const text = message.trim();
    if (!text || sending) return;

    setSending(true);
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/chat/${bookingId}/messages`,
        {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({ message: text }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Message could not be sent.');
      }

      setMessage('');
      await loadMessages();
    } catch (err) {
      setError(err.message || 'Unable to send message.');
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between bg-slate-900 px-5 py-4 text-white">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-orange-500 p-2">
            <MessageCircle size={20} />
          </div>
          <div>
            <h3 className="font-bold">Booking Chat</h3>
            <p className="text-xs text-slate-300">
              Communicate about this delivery
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadMessages}
          className="rounded-lg p-2 hover:bg-slate-700"
          title="Refresh messages"
        >
          <RefreshCw size={17} />
        </button>
      </div>

      <div className="h-72 space-y-3 overflow-y-auto bg-slate-50 p-4">
        {loading ? (
          <p className="text-center text-sm text-slate-500">
            Loading messages...
          </p>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-slate-400">
            <MessageCircle size={32} />
            <p className="mt-2 text-sm">No messages yet.</p>
            <p className="text-xs">Start the conversation!</p>
          </div>
        ) : (
          messages.map((item) => {
            const ownMessage =
              String(item.senderId) === String(currentUserId);

            return (
              <div
                key={item.id}
                className={`flex ${ownMessage ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                    ownMessage
                      ? 'rounded-br-sm bg-orange-500 text-white'
                      : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  <p className="mb-1 text-xs font-semibold opacity-75">
                    {ownMessage ? 'You' : item.senderName || 'Participant'}
                  </p>

                  <p className="whitespace-pre-wrap break-words text-sm">
                    {item.message}
                  </p>

                  <p className="mt-1 text-right text-[10px] opacity-70">
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleString()
                      : ''}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {error && (
        <p className="px-4 pt-2 text-xs text-red-600">{error}</p>
      )}

      <form
        onSubmit={handleSend}
        className="flex gap-2 border-t border-slate-200 p-3"
      >
        <input
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={2000}
          placeholder="Type your message..."
          className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-orange-500"
        />

        <button
          type="submit"
          disabled={!message.trim() || sending}
          className="rounded-xl bg-orange-500 px-4 text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send size={18} />
        </button>
      </form>
    </section>
  );
}
