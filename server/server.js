require('./config/loadEnv');

const app = require('./app');
const checkEnv = require('./config/checkEnv');
const connectDB = require('./config/db');

const problem = checkEnv(process.env);
if (problem) {
  console.error(problem);
  process.exit(1);
}

async function start() {
  await connectDB();
  const port = process.env.PORT || 3000;
  const server = app.listen(port, () => console.log(`Listening on port ${port}`));

  // Docker sends this to stop the container. Without it, Docker waits ten seconds and kills it.
  process.on('SIGTERM', () => server.close(() => process.exit(0)));
}

start().catch((err) => {
  console.error('Could not start:', err);
  process.exit(1);
});
