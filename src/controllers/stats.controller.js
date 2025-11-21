const User = require('../models/user.model');

// GET /api/stats/roles
async function countByRole(req, res) {
  try {
    const result = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
      { $project: { role: '$_id', count: 1, _id: 0 } }
    ]);
    return res.json(result);
  } catch (err) {
    console.error('COUNT_BY_ROLE_ERROR:', err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

// GET /api/stats/dashboard - returns total, admins, users
async function dashboardCards(req, res) {
  try {
    const stats = await User.aggregate([
      {
        $facet: {
          totalUsers: [{ $count: 'value' }],
          admins: [{ $match: { role: 'admin' } }, { $count: 'value' }],
          users: [{ $match: { role: 'user' } }, { $count: 'value' }]
        }
      },
      {
        $project: {
          total: { $arrayElemAt: ['$totalUsers.value', 0] },
          admins: { $arrayElemAt: ['$admins.value', 0] },
          users: { $arrayElemAt: ['$users.value', 0] }
        }
      }
    ]);

    const out = stats[0] || { total: 0, admins: 0, users: 0 };
    // normalize undefined to 0
    out.total = out.total || 0;
    out.admins = out.admins || 0;
    out.users = out.users || 0;
    return res.json(out);
  } catch (err) {
    console.error('DASHBOARD_CARDS_ERROR:', err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

// GET /api/stats/monthly-signups
async function monthlySignups(req, res) {
  try {
    const months = parseInt(req.query.months || '6', 10);
    const start = new Date();
    start.setMonth(start.getMonth() - (months - 1));
    start.setHours(0,0,0,0);

    const pipeline = [
      { $match: { createdAt: { $gte: start } } },
      { $project: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } } },
      { $group: { _id: { year: '$year', month: '$month' }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ];

    const data = await User.aggregate(pipeline);
    // format for frontend: [{ year, month, count }, ...]
    const formatted = data.map(d => ({ year: d._id.year, month: d._id.month, count: d.count }));

    return res.json(formatted);
  } catch (err) {
    console.error('MONTHLY_SIGNUPS_ERROR:', err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

// GET /api/stats/weekly-signups
async function weeklySignups(req, res) {
  try {
    const weeks = parseInt(req.query.weeks || '6', 10);
    const start = new Date();
    // set to start of current day then subtract (weeks-1)*7 days
    start.setHours(0,0,0,0);
    start.setDate(start.getDate() - (weeks - 1) * 7);

    const pipeline = [
      { $match: { createdAt: { $gte: start } } },
      { $project: { year: { $isoWeekYear: '$createdAt' }, week: { $isoWeek: '$createdAt' } } },
      { $group: { _id: { year: '$year', week: '$week' }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.week': 1 } }
    ];

    const data = await User.aggregate(pipeline);
    const formatted = data.map(d => ({ year: d._id.year, week: d._id.week, count: d.count }));
    return res.json(formatted);
  } catch (err) {
    console.error('WEEKLY_SIGNUPS_ERROR:', err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

// GET /api/stats/recent?limit=10
async function recentSignups(req, res) {
  try {
    const limit = parseInt(req.query.limit || '10', 10);
    const data = await User.aggregate([
      { $sort: { createdAt: -1 } },
      { $limit: limit },
      { $project: { name: 1, email: 1, role: 1, createdAt: 1 } }
    ]);
    return res.json(data);
  } catch (err) {
    console.error('RECENT_SIGNUPS_ERROR:', err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

// GET /api/stats/top-domains?limit=10
async function topDomains(req, res) {
  try {
    const limit = parseInt(req.query.limit || '10', 10);
    const data = await User.aggregate([
      { $project: { domain: { $arrayElemAt: [{ $split: ['$email', '@'] }, 1] } } },
      { $group: { _id: '$domain', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: limit },
      { $project: { domain: '$_id', count: 1, _id: 0 } }
    ]);
    return res.json(data);
  } catch (err) {
    console.error('TOP_DOMAINS_ERROR:', err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

// GET /api/stats/search?page=1&limit=20&q=term
async function searchUsers(req, res) {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '20', 10);
    const q = req.query.q || '';
    const match = q
      ? { $or: [ { name: { $regex: q, $options: 'i' } }, { email: { $regex: q, $options: 'i' } } ] }
      : {};

    const pipeline = [
      { $match: match },
      { $sort: { createdAt: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      { $project: { name:1, email:1, role:1, createdAt:1 } }
    ];

    const results = await User.aggregate(pipeline);
    return res.json(results);
  } catch (err) {
    console.error('SEARCH_USERS_ERROR:', err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { countByRole, dashboardCards, monthlySignups, weeklySignups, recentSignups, topDomains, searchUsers };