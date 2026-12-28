process.env.JWT_SECRET = 'test-secret';

// Request logs would bury the test results.
jest.mock('morgan', () => () => (req, res, next) => next());
