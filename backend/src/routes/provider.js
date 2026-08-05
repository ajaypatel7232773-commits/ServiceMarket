const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.json({ message: 'Provider API - step 4' });
});

module.exports = router;