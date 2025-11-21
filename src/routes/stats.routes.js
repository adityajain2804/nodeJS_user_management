const express = require('express');
const {
  countByRole,
  dashboardCards,
  monthlySignups,
  weeklySignups,
  recentSignups,
  topDomains,
  searchUsers
} = require('../controllers/stats.controller');

const router = express.Router();

router.get('/stats/roles', countByRole);
router.get('/stats/dashboard', dashboardCards);
router.get('/stats/monthly-signups', monthlySignups);
router.get('/stats/weekly-signups', weeklySignups);
router.get('/stats/recent', recentSignups);
router.get('/stats/top-domains', topDomains);
router.get('/stats/search', searchUsers);

module.exports = router;