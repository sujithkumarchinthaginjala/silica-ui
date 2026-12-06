const find = id => document.getElementById(id);
const preflight = find('preflight-action');
const deployments = find('deployments');
const form = find('release-form');

if (preflight) {
  const publish = find('publish');
  const reset = find('reset-release');
  const status = find('release-status');
  const checks = find('preflight');
  const feedback = find('release-feedback');
  const wait = () => new Promise(resolve => setTimeout(resolve, 800));

  preflight.addEventListener('click', async () => {
    preflight.setAttribute('loading', '');
    publish.setAttribute('disabled', '');
    reset.setAttribute('disabled', '');
    checks.textContent = 'Running';
    feedback.textContent = 'Checking release metadata, production access, and rollback readiness.';
    await wait();
    preflight.removeAttribute('loading');
    publish.removeAttribute('disabled');
    reset.removeAttribute('disabled');
    checks.textContent = 'Passed';
    feedback.textContent = 'Preflight passed. You can publish this release.';
  });

  publish.addEventListener('click', async () => {
    publish.setAttribute('loading', '');
    preflight.setAttribute('disabled', '');
    reset.setAttribute('disabled', '');
    status.textContent = 'Publishing';
    feedback.textContent = 'Publishing Atlas 2.4 to the preview environment.';
    await wait();
    publish.setAttribute('disabled', '');
    publish.removeAttribute('loading');
    reset.removeAttribute('disabled');
    status.textContent = 'Published';
    status.dataset.tone = 'ready';
    feedback.textContent = 'Atlas 2.4 is published in this preview.';
  });

  reset.addEventListener('click', () => {
    preflight.removeAttribute('disabled');
    publish.setAttribute('disabled', '');
    reset.setAttribute('disabled', '');
    status.textContent = 'Draft';
    delete status.dataset.tone;
    checks.textContent = 'Not run';
    feedback.textContent = 'Run preflight to enable publishing.';
    preflight.shadowRoot.querySelector('button').focus();
  });
}

if (deployments) {
  const environment = find('environment');
  const outcome = find('outcome');
  const sort = find('sort');
  const rows = Array.from(deployments.children);

  function updateDeployments() {
    let count = 0;
    for (const row of rows) {
      const matchesEnvironment = environment.value === 'all' || row.dataset.env === environment.value;
      const matchesOutcome = outcome.value === 'all' || row.dataset.outcome === outcome.value;
      row.hidden = !(matchesEnvironment && matchesOutcome);
      if (!row.hidden) count++;
    }
    const sorted = sort.value === 'oldest' ? [...rows].reverse() : rows;
    deployments.append(...sorted);
    find('deployment-count').textContent = `${count} ${count === 1 ? 'deployment' : 'deployments'}`;
    find('deployment-empty').hidden = count > 0;
  }

  for (const dropdown of [environment, outcome, sort]) {
    dropdown.addEventListener('change', updateDeployments);
  }
}

if (form) {
  const reviewerSearch = find('reviewer-search');
  const reviewers = Array.from(find('reviewers').children);

  function updateSummary() {
    const data = new FormData(form);
    const date = data.get('date');
    const time = data.get('time');
    const rollout = data.get('rollout');
    find('summary-release').textContent = data.get('release') || 'Untitled release';
    find('summary-window').textContent = [date, time].filter(Boolean).join(' · ') || 'Unscheduled';
    find('summary-rollout').textContent = rollout ? `${rollout}%` : 'Not set';
    const query = reviewerSearch.value.trim().toLowerCase();
    for (const reviewer of reviewers) {
      reviewer.hidden = !reviewer.textContent.toLowerCase().includes(query);
    }
    find('no-reviewers').hidden = reviewers.some(reviewer => !reviewer.hidden);
  }

  form.addEventListener('input', updateSummary);
  form.addEventListener('change', updateSummary);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    find('submission').textContent = `${data.get('release')} is scheduled for ${data.get('date')} at ${data.get('time')} UTC in this preview.`;
  });
  form.addEventListener('invalid', event => {
    const details = event.target.closest('details');
    if (details) details.open = true;
  }, true);
  form.addEventListener('reset', () => {
    find('submission').textContent = '';
    queueMicrotask(updateSummary);
  });
}
