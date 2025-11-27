// Ensure a single global API_BASE without redeclaring `const` across files
window.API_BASE = window.API_BASE || '/api';

let weeklyChartInstance = null;
let weeklyLoaded = false;
let recentLoaded = false;
let domainsLoaded = false;
let myRequestsLoaded = false;

// Navigation between views
function showView(viewName) {
  // Hide all views
  const homeView = document.getElementById('homeView');
  const dashboardView = document.getElementById('dashboardView');
  const weeklyView = document.getElementById('weeklyView');
  const recentView = document.getElementById('recentView');
  const domainsView = document.getElementById('domainsView');
  const myRequestsView = document.getElementById('myRequestsView');

  if (homeView) homeView.style.display = 'none';
  if (dashboardView) dashboardView.style.display = 'none';
  if (weeklyView) weeklyView.style.display = 'none';
  if (recentView) recentView.style.display = 'none';
  if (domainsView) domainsView.style.display = 'none';
  if (myRequestsView) myRequestsView.style.display = 'none';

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
  } else if (viewName === 'myRequests') {
    if (myRequestsView) myRequestsView.style.display = 'block';
    if (!myRequestsLoaded) loadMyRequests();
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

// Load user's own change requests
async function loadMyRequests() {
  const tbody = document.getElementById('myRequestsTableBody');
  const noRequestsState = document.getElementById('noRequestsState');
  const tableContainer = tbody?.closest('.table-container');
  
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/index.html';
      return;
    }

    const res = await fetch(`${window.API_BASE}/user/my-requests`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (res.status === 401) {
      window.location.href = '/index.html';
      return;
    }

    if (!res.ok) throw new Error('Failed to load requests');

    const requests = await res.json();
    
    if (requests.length === 0) {
      if (tableContainer) tableContainer.style.display = 'none';
      if (noRequestsState) noRequestsState.style.display = 'block';
      myRequestsLoaded = true;
      return;
    }

    if (tableContainer) tableContainer.style.display = 'block';
    if (noRequestsState) noRequestsState.style.display = 'none';

    tbody.innerHTML = requests.map(req => {
      const changes = req.requestedChanges || {};
      const changesHtml = Object.entries(changes)
        .map(([key, value]) => `<strong>${key}:</strong> ${escapeHtml(String(value))}`)
        .join('<br>');
      
      const statusColor = req.status === 'approved' ? 'admin' : req.status === 'rejected' ? '' : 'user';
      const statusStyle = req.status === 'rejected' ? 'background: #fee2e2; color: #991b1b;' : '';
      
      const formattedDate = new Date(req.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      const adminComment = req.adminComment || 
        (req.status === 'approved' ? 'Your changes have been applied' : 
         req.status === 'pending' ? 'Waiting for admin review' : '-');

      return `
        <tr>
          <td>${changesHtml || 'No changes'}</td>
          <td>
            <span class="role-badge ${statusColor}" style="${statusStyle}">
              ${req.status === 'approved' ? '✓ ' : req.status === 'rejected' ? '✗ ' : '⏳ '}
              ${req.status.toUpperCase()}
            </span>
          </td>
          <td class="hide-mobile">${formattedDate}</td>
          <td class="hide-mobile" style="max-width: 300px; word-wrap: break-word;">
            ${escapeHtml(adminComment)}
          </td>
        </tr>
      `;
    }).join('');

    myRequestsLoaded = true;
  } catch (err) {
    console.error('LOAD_MY_REQUESTS_ERROR:', err.message);
    tbody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align: center; padding: 2rem; color: var(--danger-color);">
          Error loading requests. Please try again.
        </td>
      </tr>
    `;
  }
}

// Make loadMyRequests globally accessible
window.loadMyRequests = loadMyRequests;

// run on load
window.addEventListener('DOMContentLoaded', () => {
  // Show home view by default
  showView('home');
});
