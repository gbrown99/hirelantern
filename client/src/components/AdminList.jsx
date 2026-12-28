import { useState } from 'react';

import { getPage } from '../utils/lists';
import Notice from './Notice';
import Paginator from './Paginator';

// A list with a search box and pages. `matches` gets an item and the search text in
// lower case.
export default function AdminList({ label, items, matches, renderItem, pageSize = 8 }) {
  const [text, setText] = useState('');
  const [page, setPage] = useState(0);

  const found = items.filter((item) => matches(item, text.trim().toLowerCase()));
  const { currentPage, totalPages, items: shown } = getPage(found, page, pageSize);

  return (
    <>
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        className="mb-3 w-full rounded-lg bg-black px-4 py-2.5 text-white placeholder:text-neutral-400"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setPage(0);
        }}
      />
      <div className="panel-body">
        {found.length === 0 && <Notice title="Nothing found" />}
        <ul>{shown.map(renderItem)}</ul>
      </div>
      <Paginator currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} />
    </>
  );
}
