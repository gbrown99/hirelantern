// A message in place of a list, for when it's loading, empty or couldn't be loaded.
export default function Notice({ title, children }) {
  return (
    <div role="status" className="px-4 py-12 text-center text-white">
      <p className="text-lg font-bold">{title}</p>
      {children && <div className="mt-2 text-neutral-300">{children}</div>}
    </div>
  );
}
