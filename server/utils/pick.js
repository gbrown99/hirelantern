// Copies only the listed fields, so a request can't set anything else.
function pick(source, fields) {
  return Object.fromEntries(
    fields.filter((field) => source[field] !== undefined).map((field) => [field, source[field]]),
  );
}

module.exports = pick;
