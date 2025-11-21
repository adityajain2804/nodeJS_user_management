// Ensure a single global API_BASE without redeclaring `const` across files
window.API_BASE = window.API_BASE || '/api';

let weeklyChartInstance = null;
let weeklyLoaded = false;
let recentLoaded = false;
let domainsLoaded = false;

// Navigation between views
function showView(viewName) {
  // Hide all views
  const homeView = document.getElementById('homeView');
  const dashboardView = document.getElementById('dashboardView');
  const weeklyView = document.getElementById('weeklyView');
  const recentView = document.getElementById('recentView');
  const domainsView = document.getElementById('domainsView');

  if (homeView) homeView.style.display = 'none';
  if (dashboardView) dashboardView.style.display = 'none';
  if (weeklyView) weeklyView.style.display = 'none';
  if (recentView) recentView.style.display = 'none';
  if (domainsView) domainsView.style.display = 'none';

  // Show selected view and load data if needed
  if (viewName === 'home') {
    if (homeView) homeView.style.display = 'block';
  } else if (viewName === 'dashboard') {
    if (dashboardView) dashboardView.style.display = 'block';
    loadDashboardStats();
    // Load users table when dashboard view is shown
    if (typeof loadUsers === 'function') {
      loadUsers();
    }
  } else if (viewName === 'weekly') {
    if (weeklyView) weeklyView.style.display = 'block';
    if (!weeklyLoaded) loadWeeklySignups(6);
  } else if (viewName === 'recent') {
    if (recentView) recentView.style.display = 'block';
    if (!recentLoaded) loadRecentSignups(6);
  } else if (viewName === 'domains') {
    if (domainsView) domainsView.style.display = 'block';
    if (!domainsLoaded) loadTopDomains(6);
  }

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Make showView globally accessible
window.showView = showView;

async function loadDashboardStats() {
  try {
    const res = await fetch(`${window.API_BASE}/stats/dashboard`);
    if (!res.ok) throw new Error('Failed to load stats');
    const data = await res.json();

    document.getElementById('totalUsers').textContent = data.total || 0;
    document.getElementById('adminUsers').textContent = data.admins || 0;
    document.getElementById('regularUsers').textContent = data.users || 0;
  } catch (err) {
    console.error('LOAD_STATS_ERROR:', err.message);
  }
}

async function loadWeeklySignups(weeks = 6) {
  try {
    const res = await fetch(`${window.API_BASE}/stats/weekly-signups?weeks=${weeks}`);
    if (!res.ok) throw new Error('Failed to load weekly signups');
    const data = await res.json();

    // Build labels for the last `weeks` weeks and map counts
    const labels = [];
    const counts = [];
    const now = new Date();

    // helper: get ISO week/year
    function getISOWeekYear(d) {
      const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
      const day = date.getUTCDay() || 7;
      // set to Thursday in current week
      date.setUTCDate(date.getUTCDate() + 4 - day);
      const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
      const weekNo = Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
      return { year: date.getUTCFullYear(), week: weekNo };
    }

    for (let i = weeks - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i * 7);
      const wy = getISOWeekYear(d);
      labels.push(`W${wy.week} ${wy.year}`);
      const match = data.find(e => e.year === wy.year && e.week === wy.week);
      counts.push(match ? match.count : 0);
    }

    renderWeeklyChart(labels, counts);
    weeklyLoaded = true;
  } catch (err) {
    console.error('LOAD_WEEKLY_ERROR:', err.message);
  }
}

function renderWeeklyChart(labels, counts) {
  const ctx = document.getElementById('monthlyChart').getContext('2d');
  if (weeklyChartInstance) {
    weeklyChartInstance.data.labels = labels;
    weeklyChartInstance.data.datasets[0].data = counts;
    weeklyChartInstance.update();
    return;
  }

  weeklyChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Signups',
          data: counts,
          backgroundColor: 'rgba(49, 53, 231, 0.8)'
        }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, precision: 0 } }
    }
  });
}

async function loadRecentSignups(limit = 6) {
  try {
    const res = await fetch(`${window.API_BASE}/stats/recent?limit=${limit}`);
    if (!res.ok) throw new Error('Failed to load recent signups');
    const data = await res.json();

    const ul = document.getElementById('recentList');
    ul.innerHTML = '';
    if (!data.length) {
      ul.innerHTML = '<li class="muted">No recent signups</li>';
      return;
    }

    data.forEach(u => {
      const li = document.createElement('li');
      li.innerHTML = `<strong>${escapeHtml(u.name)}</strong> <span class="muted">— ${escapeHtml(u.email)}</span>`;
      ul.appendChild(li);
    });
    recentLoaded = true;
  } catch (err) {
    console.error('LOAD_RECENT_ERROR:', err.message);
  }
}

async function loadTopDomains(limit = 6) {
  try {
    const res = await fetch(`${window.API_BASE}/stats/top-domains?limit=${limit}`);
    if (!res.ok) throw new Error('Failed to load top domains');
    const data = await res.json();

    const ul = document.getElementById('domainsList');
    ul.innerHTML = '';
    if (!data.length) {
      ul.innerHTML = '<li class="muted">No domains found</li>';
      return;
    }

    data.forEach(d => {
      const li = document.createElement('li');
      li.innerHTML = `${escapeHtml(d.domain)} <span class="muted">(${d.count})</span>`;
      ul.appendChild(li);
    });
    domainsLoaded = true;
  } catch (err) {
    console.error('LOAD_DOMAINS_ERROR:', err.message);
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"'`]/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;","`":"&#96;"})[s]);
}

// run on load
window.addEventListener('DOMContentLoaded', () => {
  // Show home view by default
  showView('home');
});
