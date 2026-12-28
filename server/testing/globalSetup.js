const { MongoMemoryServer } = require('mongodb-memory-server');

// One MongoDB for the whole run. Each test file uses its own database in it.
module.exports = async () => {
  globalThis.mongod = await MongoMemoryServer.create();
  process.env.TEST_MONGODB_URI = globalThis.mongod.getUri();
};
