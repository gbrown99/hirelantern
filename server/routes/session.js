const express = require('express');

const { findSignedInUser } = require('../middleware/auth');
const { DEMO_ACCOUNT, demoIsOn } = require('../middleware/demoMode');

const router = express.Router();

// What the site asks for when it opens: who is signed in, and whether this is the demo.
router.get('/', async (req, res) => {
  const user = await findSignedInUser(req);
  res.json({
    user: user && !user.isDisabled ? user.toPublic() : null,
    demo: demoIsOn() ? DEMO_ACCOUNT : null,
  });
});

module.exports = router;
