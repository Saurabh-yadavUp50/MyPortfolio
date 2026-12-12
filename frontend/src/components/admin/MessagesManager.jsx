import { Check, Mail, MailOpen, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { messagesAPI } from '../../services/api';
import StatusBanner from './StatusBanner';

export default function MessagesManager({ messages = [], onSaved }) {
  const [filter, setFilter] = useState('all');
  const [status, setStatus] = useState(null);

  const filtered = messages.filter((msg) => {
    if (filter === 'unread') return !msg.isRead;
    if (filter === 'read') return msg.isRead;
    return true;
  });

  const handleToggleRead = async (msg) => {
    setStatus(null);
    try {
      await messagesAPI.markRead(msg._id, !msg.isRead);
      onSaved?.();
    } catch (err) {
      setStatus({
        type: 'error',
        message: err?.response?.data?.message || 'Failed to update message status.',
      });
    }
  };

  const handleDelete = async (id) => {
    setStatus(null);
    try {
      await messagesAPI.remove(id);
      setStatus({ type: 'success', message: 'Message deleted.' });
      onSaved?.();
    } catch (err) {
      setStatus({
        type: 'error',
        message: err?.response?.data?.message || 'Failed to delete message.',
      });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/75">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Contact Messages
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {messages.length} total message{messages.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="flex gap-2">
          {['all', 'unread', 'read'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize cursor-pointer ${
                filter === f
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 text-slate-600 hover:border-indigo-300 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <StatusBanner status={status} />

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900/75 dark:text-slate-400">
          No messages in this view yet.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((msg) => (
            <div
              key={msg._id}
              className={`rounded-2xl border p-5 shadow-sm transition-colors ${
                msg.isRead
                  ? 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/60'
                  : 'border-indigo-300 bg-indigo-50/40 dark:border-indigo-500/40 dark:bg-indigo-500/10'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    {msg.isRead ? (
                      <MailOpen className="h-4 w-4 text-slate-400" />
                    ) : (
                      <Mail className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    )}
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {msg.subject}
                    </h3>
                    {!msg.isRead && (
                      <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    From <span className="font-semibold text-slate-700 dark:text-slate-200">{msg.name}</span> ({msg.email}) •{' '}
                    {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleRead(msg)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-600 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {msg.isRead ? 'Mark Unread' : 'Mark Read'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(msg._id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer dark:border-rose-500/30 dark:bg-slate-800 dark:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
