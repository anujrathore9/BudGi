// modules/sms/routes/index.js
'use strict';

const router = require('express').Router();
const auth   = require('../../../middleware/auth');
const c      = require('../controllers/smsController');

router.use(auth);

router.post('/parse',       c.parseSingle);  // Parse single SMS (preview)
router.post('/parse-batch',  c.parseBatch);   // Parse batch (preview)
router.post('/import',      c.importSMS);     // Parse + save as transactions

module.exports = router;
