import { useState } from 'react';

// A form that shows its own progress and errors. onSubmit gets the filled-in fields as
// FormData. If it throws, the message appears above the button.
export default function Form({ onSubmit, submitLabel, children }) {
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsSending(true);
    try {
      await onSubmit(new FormData(event.currentTarget));
    } catch (err) {
      setError(err.message);
      setIsSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {children}
      {error && (
        <p role="alert" className="rounded-lg bg-red-900 px-3 py-2 text-red-50">
          {error}
        </p>
      )}
      <button type="submit" className="btn" disabled={isSending}>
        {isSending ? 'One moment…' : submitLabel}
      </button>
    </form>
  );
}
