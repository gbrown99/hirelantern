import { Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

import { useSession } from '../session';
import { formatDate, profilePath } from '../utils/format';

export default function UserRow({ user, onChange, onDelete }) {
  const isYou = useSession().user.id === user._id;

  return (
    <li className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-neutral-600 p-3 last:border-0">
      <div className="min-w-0 flex-1 basis-56">
        <Link to={profilePath(user.username)} className="font-bold hover:underline">
          {user.username}
        </Link>
        <p className="truncate text-sm text-neutral-300">{user.email}</p>
      </div>
      <p className="w-36 text-sm text-neutral-300">Joined {formatDate(user.createdAt)}</p>
      {isYou ? (
        <p className="w-56 text-sm text-neutral-400">This is you</p>
      ) : (
        <div className="flex w-56 items-center justify-between gap-3 text-sm">
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={user.isAdmin}
              onChange={(event) => onChange(user, { isAdmin: event.target.checked })}
            />
            Admin
          </label>
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={user.isDisabled}
              onChange={(event) => onChange(user, { isDisabled: event.target.checked })}
            />
            Disabled
          </label>
          <button
            type="button"
            className="icon-btn size-8"
            aria-label={`Delete ${user.username}`}
            onClick={() => onDelete(user)}
          >
            <Trash2 size={16} aria-hidden />
          </button>
        </div>
      )}
    </li>
  );
}
