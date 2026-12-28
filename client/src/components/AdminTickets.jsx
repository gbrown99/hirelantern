import { Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

import { formatDate, profilePath } from '../utils/format';
import AdminList from './AdminList';

export default function AdminTickets({ tickets, onChange, onDelete }) {
  return (
    <section className="panel" aria-labelledby="tickets-title">
      <h2 id="tickets-title" className="panel-title mb-3">
        Support Tickets
      </h2>
      <AdminList
        label="Search tickets"
        items={tickets}
        pageSize={5}
        matches={(ticket, text) =>
          `${ticket.title} ${ticket.ticketId} ${ticket.createdBy.username}`
            .toLowerCase()
            .includes(text)
        }
        renderItem={(ticket) => (
          <li key={ticket._id} className="border-b border-neutral-600 p-3 last:border-0">
            <div className="flex items-start justify-between gap-3">
              <p className="font-bold">{ticket.title}</p>
              <button
                type="button"
                className="icon-btn size-8"
                aria-label={`Delete ticket ${ticket.ticketId}`}
                onClick={() => onDelete(ticket)}
              >
                <Trash2 size={16} aria-hidden />
              </button>
            </div>
            <p className="mt-1 text-sm break-words text-neutral-200">{ticket.description}</p>
            <div className="mt-2 flex items-center justify-between gap-3 text-sm text-neutral-300">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  className="size-4 accent-primary"
                  checked={ticket.resolved}
                  onChange={(event) => onChange(ticket, { resolved: event.target.checked })}
                />
                Resolved
              </label>
              <span className="text-right">
                <Link
                  to={profilePath(ticket.createdBy.username)}
                  className="underline hover:text-white"
                >
                  {ticket.createdBy.username}
                </Link>
                , {formatDate(ticket.createdAt)}
              </span>
            </div>
          </li>
        )}
      />
    </section>
  );
}
