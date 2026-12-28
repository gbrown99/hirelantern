// For updating a list from the server after one thing in it changed.
export const replaceItem = (list, changed) =>
  list.map((item) => (item._id === changed._id ? changed : item));

export const removeItem = (list, id) => list.filter((item) => item._id !== id);

// The part of a list that belongs on one page. Pages count from 0.
export function getPage(list, page, pageSize) {
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  // The page can come from the address, where people can type anything. It can also stop
  // existing, when the last thing on it is deleted.
  const wanted = Number.isInteger(page) ? page : 0;
  const currentPage = Math.min(Math.max(wanted, 0), totalPages - 1);
  const start = currentPage * pageSize;
  return { currentPage, totalPages, items: list.slice(start, start + pageSize) };
}
