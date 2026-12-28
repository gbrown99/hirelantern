// Settings live in one .env file at the top of the project.
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '../../.env'), quiet: true });
