import { X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';

// A pop-up window. The browser's own <dialog> keeps the focus inside it, and closes it
// when someone presses Escape.
export default function Modal({ title, onClose, children }) {
  const dialog = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      className="max-h-[92vh] w-[min(38rem,94vw)] overflow-y-auto rounded-2xl bg-primary p-5 text-emerald-950"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id={titleId} className="text-2xl font-extrabold">
          {title}
        </h2>
        <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
          <X size={20} aria-hidden />
        </button>
      </div>
      {children}
    </dialog>
  );
}
