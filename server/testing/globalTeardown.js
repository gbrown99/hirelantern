module.exports = async () => {
  await globalThis.mongod.stop();
};
