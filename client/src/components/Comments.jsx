import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import api from '../api';
import { useSession } from '../session';
import useApi from '../useApi';
import { formatDate, profilePath } from '../utils/format';
import { getPage, removeItem } from '../utils/lists';
import Form from './Form';
import Notice from './Notice';
import Paginator from './Paginator';
import { StarPicker, Stars } from './Stars';

const PAGE_SIZE = 5;

// What other people say about someone. onChange runs when the average rating may be
// different.
export default function Comments({ username, onChange }) {
  const { user, openSignIn } = useSession();
  const path = `/profiles/${encodeURIComponent(username)}/comments`;
  const { data: comments, error, isLoading, setData: setComments } = useApi(path);
  const [page, setPage] = useState(0);
  const [rating, setRating] = useState(null);
  const [problem, setProblem] = useState('');

  if (isLoading) return null;
  if (error) return <Notice title={error} />;

  const isOwnProfile = user?.username === username;
  const hasCommented = comments.some((comment) => comment.author._id === user?.id);
  const { currentPage, totalPages, items } = getPage(comments, page, PAGE_SIZE);

  async function addComment(fields) {
    const comment = await api.post(path, { text: fields.get('text'), rating });
    setComments((old) => [comment, ...old]);
    setRating(null);
    setPage(0);
    onChange();
  }

  async function deleteComment(comment) {
    try {
      await api.delete(`${path}/${comment._id}`);
      setComments((old) => removeItem(old, comment._id));
      setProblem('');
      onChange();
    } catch (err) {
      setProblem(err.message);
    }
  }

  return (
    <section aria-labelledby="comments-title" className="mx-auto mt-8 max-w-2xl">
      <h2 id="comments-title" className="mb-4 text-xl font-bold text-primary">
        Comments
      </h2>

      {!user && (
        <button type="button" className="mb-4 underline" onClick={openSignIn}>
          Sign in to leave a comment
        </button>
      )}
      {user && !isOwnProfile && !hasCommented && (
        <div className="panel mb-6 p-4">
          <Form onSubmit={addComment} submitLabel="Post Comment">
            <div className="flex items-center gap-3">
              <span className="font-bold">Rating</span>
              <div className="rounded-lg bg-black px-2 py-1">
                <StarPicker value={rating} onChange={setRating} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="comment-text">What was it like to work with them?</label>
              <textarea id="comment-text" name="text" rows={3} maxLength={1000} required />
            </div>
          </Form>
        </div>
      )}

      {problem && (
        <p role="alert" className="mb-3 text-red-300">
          {problem}
        </p>
      )}
      {comments.length === 0 && <Notice title="No comments yet" />}
      <ul className="flex flex-col gap-3">
        {items.map((comment) => (
          <li key={comment._id} className="rounded-xl bg-neutral-900 p-4">
            <div className="flex items-center gap-3">
              <Link
                to={profilePath(comment.author.username)}
                className="font-bold text-primary hover:underline"
              >
                {comment.author.username}
              </Link>
              {comment.rating && <Stars rating={comment.rating} size={15} />}
              <span className="ml-auto text-sm text-neutral-400">
                {formatDate(comment.createdAt)}
              </span>
              {(comment.author._id === user?.id || user?.isAdmin) && (
                <button
                  type="button"
                  className="text-neutral-400 hover:text-red-300"
                  aria-label={`Delete ${comment.author.username}'s comment`}
                  onClick={() => deleteComment(comment)}
                >
                  <Trash2 size={18} aria-hidden />
                </button>
              )}
            </div>
            <p className="mt-2 whitespace-pre-wrap text-neutral-200">{comment.text}</p>
          </li>
        ))}
      </ul>
      <Paginator currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} />
    </section>
  );
}
