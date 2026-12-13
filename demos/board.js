import '../src/register.js';

const ICONS = {
  plus: '<svg class="spec-svg" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg>',
  arrow: '<svg class="spec-svg" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
  folder: '<svg class="spec-svg" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 5h12v8H2zM2 5V3h4l2 2"/></svg>',
  check: '<svg class="spec-svg" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3 3 7-7"/></svg>',
};

function specHeader(num, title, tag) {
  return `
    <div class="spec-heading">
      <span class="num">${num}</span>
      <h3>${title}</h3>
      <span class="spec-code">${tag}</span>
    </div>
  `;
}

function buildPanel(theme) {
  const isDark = theme === 'dark';
  const numPrefix = (n) => String(n).padStart(2, '0');
  const titleLabel = isDark ? '02 / Graphite' : '01 / Chalk';
  const themeSubtitle = isDark ? 'DARK · SAME SYSTEM' : 'LIGHT · SAME SYSTEM';

  return `
    <section class="sb ${theme}-board" data-theme="${theme}" aria-label="${theme} component specimens">
      <div class="theme-heading">
        <h2>${titleLabel}</h2>
        <span>${themeSubtitle}</span>
      </div>

      <section class="signature">
        <div class="signature-kicker">SILICA / CONTOUR</div>
        <h3>Still, until lifted.<br>Then a trace of light.</h3>
        <p>Matte controls keep the workspace quiet. Popovers, dialogs, snackbars, and toasts reveal a fine, interrupted contour where a temporary layer lifts above it.</p>
        <div class="signature-demo">
          <button class="signature-action" type="button" data-state="ready">
            <span class="word">Save changes</span>
            <span class="status-window" aria-hidden="true">${ICONS.arrow}</span>
          </button>
          <small>MATTE CONTROL / NO GLOW<br>ready &rarr; saving &rarr; saved</small>
        </div>
        <div class="signature-note">
          <span><i></i>Shared asymmetric form</span>
          <span><i></i>Light on raised layers only</span>
        </div>
        <span class="demo-feedback" role="status" style="position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden"></span>
      </section>

      <section class="spec" data-component="button">
        ${specHeader(numPrefix(1), 'Button', 'ui-button')}
        <div class="variants">
          <ui-button variant="primary" data-status-msg="Primary action selected">${ICONS.plus} Create workspace</ui-button>
          <ui-button variant="secondary" data-status-msg="Secondary action selected">Secondary</ui-button>
          <ui-button variant="ghost" data-status-msg="Quiet action selected">Quiet action ${ICONS.arrow}</ui-button>
          <ui-button variant="danger" data-status-msg="Danger action selected">Archive</ui-button>
          <ui-button class="btn-icon" variant="secondary" aria-label="Add workspace" data-status-msg="Icon button selected">${ICONS.plus}</ui-button>
        </div>
        <div class="states">
          <div class="state"><ui-button variant="primary" data-status-msg="Button rest activated">Continue</ui-button><span class="state-tag">rest</span></div>
          <div class="state"><ui-button class="spec-hover" variant="primary" data-status-msg="Button hover specimen activated">Continue</ui-button><span class="state-tag">hover / specimen</span></div>
          <div class="state"><ui-button class="spec-pressed" variant="primary" data-status-msg="Button pressed specimen activated">Continue</ui-button><span class="state-tag">pressed / specimen</span></div>
          <div class="state"><ui-button class="spec-focus" variant="primary" data-status-msg="Button focus specimen activated">Continue</ui-button><span class="state-tag">focus / specimen</span></div>
          <div class="state"><ui-button disabled>Continue</ui-button><span class="state-tag">disabled</span></div>
          <div class="state"><ui-button loading>Saving</ui-button><span class="state-tag">loading</span></div>
        </div>
        <div class="sizing">
          <ui-button size="sm" data-status-msg="Small size (36 px)">Small</ui-button>
          <ui-button size="md" data-status-msg="Medium size (44 px)">Medium</ui-button>
          <ui-button size="lg" data-status-msg="Large size (52 px)">Large</ui-button>
        </div>
        <p class="sizes-note">36 / 44 / 52 px · one size contract for buttons and fields</p>
      </section>

      <section class="spec" data-component="input">
        ${specHeader(numPrefix(2), 'Input', 'ui-input')}
        <div class="fields">
          <ui-input id="${theme}-name" label="Workspace name" value="Silica Studio" helper="Default · persistent label" placeholder="Workspace name"></ui-input>
          <ui-input id="${theme}-focus" class="spec-focus" label="Workspace name" value="Silica Studio" helper="Focus specimen · 2 px outline" placeholder="Workspace name"></ui-input>
          <ui-input id="${theme}-email" type="email" label="Contact email" value="team@" error="Enter a complete email address." placeholder="you@company.com"></ui-input>
          <ui-input id="${theme}-valid" data-validate-init label="Workspace URL" value="silica-studio" pattern="^[a-z0-9-]+$" required helper="Available in this workspace." placeholder="slug"></ui-input>
          <ui-input id="${theme}-search" type="search" label="Search" placeholder="Search components…" clearable helper="Empty · search field"></ui-input>
          <ui-input id="${theme}-disabled" label="Managed domain" value="silica.studio" disabled helper="Managed by your administrator." placeholder="domain"></ui-input>
        </div>
      </section>

      <section class="spec" data-component="card">
        ${specHeader(numPrefix(3), 'Card', 'ui-card')}
        <div class="card-pair">
          <ui-card card-id="${theme}-card-default">
            <div class="card-top">
              <span class="card-icon">${ICONS.folder}</span>
              <span class="badge">TEAM</span>
            </div>
            <div class="card-body-copy">
              <h4>Design workspace</h4>
              <p>A shared place for your team’s components and decisions.</p>
            </div>
            <div slot="footer" class="card-foot">
              <span>8 members</span>
              <ui-button size="sm" data-status-msg="Card action selected">Open ${ICONS.arrow}</ui-button>
            </div>
          </ui-card>

          <ui-card card-id="${theme}-card-selected" selected>
            <div class="card-top">
              <span class="card-icon">${ICONS.folder}</span>
              <span class="selection-mark" aria-hidden="true">${ICONS.check}</span>
            </div>
            <div class="card-body-copy">
              <h4>Design workspace</h4>
              <p>The same surface, with a single accent boundary for selection.</p>
            </div>
            <div slot="footer" class="card-foot">
              <span>Selected</span>
              <ui-button size="sm" data-status-msg="Selected card action selected">Open ${ICONS.arrow}</ui-button>
            </div>
          </ui-card>
        </div>
        <p class="spec-note">Flat at rest. A top index notch anchors the container; selection extends the notch and adds a corner mark.</p>
      </section>

      <section class="spec" data-component="dropdown">
        ${specHeader(numPrefix(4), 'Dropdown / Popover', 'ui-dropdown')}
        <div class="stage-controls">
          <span>BACKGROUND TEST</span>
          <button type="button" data-bg="plain" aria-pressed="true">Canvas</button>
          <button type="button" data-bg="tinted" aria-pressed="false">Tint</button>
          <button type="button" data-bg="split" aria-pressed="false">Split</button>
        </div>
        <div class="elevation-stage">
          <div class="popover-layout">
            <ui-dropdown id="${theme}-dropdown" value="team" variant="accent" aria-label="Workspace plan">
              <option value="personal">Personal</option>
              <option value="team" data-meta="Active">Team</option>
              <option value="business">Business</option>
              <option value="enterprise" disabled>Enterprise</option>
            </ui-dropdown>
          </div>
          <span class="edge-caption">1 px contour / two quiet arcs / no moving shine</span>
        </div>
        <p class="spec-note">Two short, stationary arcs reveal the lift when opened. Most of the perimeter stays neutral; text sits on a matte raised surface.</p>
      </section>

      <section class="spec" data-component="modal">
        ${specHeader(numPrefix(5), 'Dialog / Modal', 'ui-modal')}
        <div class="elevation-stage dialog-stage">
          <div class="raised dialog-sample">
            <span class="contour-light" aria-hidden="true"></span>
            <div class="dialog-inner">
              <div class="dialog-symbol">${ICONS.check}</div>
              <h4>Save workspace changes?</h4>
              <p>These changes will be visible to everyone in Silica Studio.</p>
            </div>
            <div class="dialog-foot">
              <ui-button variant="secondary" data-status-msg="Static cancel specimen">Cancel</ui-button>
              <ui-button variant="primary" data-status-msg="Static confirmation specimen">Save changes</ui-button>
            </div>
          </div>
        </div>
        <div class="live-row">
          <ui-button variant="secondary" data-open-modal="${theme}">Try confirmation ${ICONS.arrow}</ui-button>
          <span class="state-tag">Focus containment · Escape · return</span>
        </div>
        <ui-modal id="${theme}-modal" size="md" placement="center" view="confirm" title="Save workspace changes?" description="Silica Studio confirmation">
          <ui-modal-view name="confirm">
            <div class="modal-copy">
              <p>These changes will be visible to everyone in Silica Studio.</p>
            </div>
            <div slot="footer" class="dialog-foot" style="border-top:0;padding:8px 0 0">
              <ui-button variant="secondary" data-close-modal>Cancel</ui-button>
              <ui-button variant="primary" data-confirm-modal>Save changes</ui-button>
            </div>
          </ui-modal-view>
        </ui-modal>
      </section>

      <section class="spec" data-component="accordion">
        ${specHeader(numPrefix(6), 'Accordion', 'ui-accordion')}
        <ui-accordion variant="separated" size="md">
          <ui-accordion-item value="access" heading="Who can access this workspace?" meta="01" open>
            <p>Invited members can view shared projects. Owners manage permissions and billing.</p>
          </ui-accordion-item>
          <ui-accordion-item value="plan" heading="Can I change my plan later?" meta="02">
            <p>Yes. You can change the plan from workspace settings whenever your team needs to.</p>
          </ui-accordion-item>
          <ui-accordion-item value="storage" heading="Where is my data stored?" meta="03">
            <p>This is a local live specimen board. All state remains in your current browser tab.</p>
          </ui-accordion-item>
        </ui-accordion>
      </section>

      <section class="spec" data-component="carousel">
        ${specHeader(numPrefix(7), 'Carousel', 'ui-carousel')}
        <ui-carousel loop label="${theme} surface principles">
          <ui-carousel-slide>
            <div class="slide-box">
              <span class="slide-index">01 / SURFACE</span>
              <h4>Make room for the work.</h4>
              <p>Matte surfaces support readable content without visual noise.</p>
            </div>
          </ui-carousel-slide>
          <ui-carousel-slide>
            <div class="slide-box">
              <span class="slide-index">02 / SHAPE</span>
              <h4>A familiar silhouette.</h4>
              <p>Asymmetric corners connect every component in the family.</p>
            </div>
          </ui-carousel-slide>
          <ui-carousel-slide>
            <div class="slide-box">
              <span class="slide-index">03 / ELEVATION</span>
              <h4>A trace of light.</h4>
              <p>Temporary layers reveal their lift through a restrained contour.</p>
            </div>
          </ui-carousel-slide>
        </ui-carousel>
      </section>

      <section class="spec" data-component="checkbox">
        ${specHeader(numPrefix(8), 'Checkbox', 'ui-checkbox')}
        <fieldset class="choice-group">
          <legend>Workspace notifications</legend>
          <ui-checkbox checked>Product updates</ui-checkbox>
          <ui-checkbox>Weekly activity summary</ui-checkbox>
          <ui-checkbox indeterminate>Some projects selected</ui-checkbox>
          <ui-checkbox disabled>Security alerts (managed)</ui-checkbox>
        </fieldset>
      </section>

      <section class="spec" data-component="radio">
        ${specHeader(numPrefix(9), 'Radio', 'ui-radio')}
        <ui-radio-group name="${theme}-visibility" value="private" label="Default project visibility">
          <ui-radio value="private">Private to invited members</ui-radio>
          <ui-radio value="workspace">Everyone in the workspace</ui-radio>
          <ui-radio value="public" disabled>Public link (unavailable)</ui-radio>
        </ui-radio-group>
      </section>

      <section class="spec" data-component="tabs">
        ${specHeader(numPrefix(10), 'Tabs', 'ui-tabs')}
        <ui-tabs value="overview">
          <ui-tab-panel value="overview" label="Overview">
            <h4 style="font-size:14px;font-weight:550;margin-bottom:6px">Your workspace, together.</h4>
            <p style="font-size:12px;color:var(--muted)">Manage the shared space for your team and keep project defaults consistent.</p>
          </ui-tab-panel>
          <ui-tab-panel value="members" label="Members">
            <h4 style="font-size:14px;font-weight:550;margin-bottom:6px">8 members</h4>
            <p style="font-size:12px;color:var(--muted)">Two owners and six collaborators have access to this workspace.</p>
          </ui-tab-panel>
          <ui-tab-panel value="activity" label="Activity">
            <h4 style="font-size:14px;font-weight:550;margin-bottom:6px">Everything is up to date.</h4>
            <p style="font-size:12px;color:var(--muted)">The workspace settings were updated today.</p>
          </ui-tab-panel>
        </ui-tabs>
      </section>

      <section class="spec" data-component="stepper">
        ${specHeader(numPrefix(11), 'Stepper', 'ui-stepper')}
        <ui-stepper id="${theme}-stepper" active="0" label="${theme} workspace creation">
          <ui-step step-id="details" label="Details"></ui-step>
          <ui-step step-id="members" label="Members"></ui-step>
          <ui-step step-id="review" label="Review"></ui-step>
          <ui-step-panel step-id="details">
            <h4 style="font-size:14px;margin-bottom:6px">Name your workspace</h4>
            <p style="font-size:12px;color:var(--muted)">Start with the details your team will recognize.</p>
          </ui-step-panel>
          <ui-step-panel step-id="members">
            <h4 style="font-size:14px;margin-bottom:6px">Bring your team</h4>
            <p style="font-size:12px;color:var(--muted)">Invite collaborators and assign workspace roles.</p>
          </ui-step-panel>
          <ui-step-panel step-id="review">
            <h4 style="font-size:14px;margin-bottom:6px">Ready to create</h4>
            <p style="font-size:12px;color:var(--muted)">Review your details before creating the workspace.</p>
          </ui-step-panel>
        </ui-stepper>
        <div class="step-actions">
          <ui-button size="sm" variant="secondary" data-step-back="${theme}" disabled>Back</ui-button>
          <ui-button size="sm" variant="secondary" data-step-next="${theme}">Continue</ui-button>
        </div>
      </section>

      <section class="spec" data-component="snackbar">
        ${specHeader(numPrefix(12), 'Snackbar', 'ui-snackbar')}
        <div class="notice-stage">
          <ui-snackbar inline open duration="0" message="Workspace changes saved."></ui-snackbar>
        </div>
        <div class="notice-demo-actions">
          <ui-button size="sm" variant="secondary" data-show-snackbar="${theme}">Show snackbar</ui-button>
        </div>
        <p class="demo-result" data-snack-status role="status"></p>
        <ui-snackbar id="${theme}-live-snack" position="bottom-center" duration="4000" message="Workspace changes saved."></ui-snackbar>
      </section>

      <section class="spec" data-component="toast">
        ${specHeader(numPrefix(13), 'Toast', 'ui-toast')}
        <div class="notice-stage">
          <ui-toast inline variant="success" duration="0" title="Invitation sent" description="Alex can now join Silica Studio."></ui-toast>
        </div>
        <div class="notice-demo-actions">
          <ui-button size="sm" variant="secondary" data-show-toast="${theme}">Show toast</ui-button>
        </div>
        <p class="demo-result" data-toast-status role="status"></p>
      </section>

      <section class="spec" data-component="toggle">
        ${specHeader(numPrefix(14), 'Toggle', 'ui-toggle')}
        <div class="toggle-stack">
          <ui-toggle checked description="Receive important workspace updates.">Email notifications</ui-toggle>
          <ui-toggle description="A quiet summary every Monday.">Weekly digest</ui-toggle>
          <ui-toggle checked disabled description="Managed by your organization.">Audit logging</ui-toggle>
        </div>
      </section>

      <section class="spec" data-component="foundation">
        ${specHeader(numPrefix(15), 'Shared roles', 'foundation / v01')}
        <div class="token-grid">
          <div class="token"><span class="swatch" style="background:var(--canvas)"></span>Canvas</div>
          <div class="token"><span class="swatch" style="background:var(--surface)"></span>Surface</div>
          <div class="token"><span class="swatch" style="background:var(--raised)"></span>Raised</div>
          <div class="token"><span class="swatch" style="background:var(--line)"></span>Border</div>
          <div class="token"><span class="swatch" style="background:var(--text)"></span>Text</div>
          <div class="token"><span class="swatch" style="background:var(--muted)"></span>Muted</div>
          <div class="token"><span class="swatch" style="background:var(--accent)"></span>Accent</div>
          <div class="token"><span class="swatch" style="background:var(--focus)"></span>Focus</div>
          <div class="token"><span class="swatch" style="background:var(--success)"></span>Success</div>
          <div class="token"><span class="swatch" style="background:var(--warning)"></span>Warning</div>
          <div class="token"><span class="swatch" style="background:var(--danger)"></span>Danger</div>
          <div class="token"><span class="swatch" style="background:var(--edge-solid)"></span>Edge</div>
        </div>
        <div class="rule-strip">
          <div><b>Spacing</b>4 · 8 · 12 · 16 · 24 · 32</div>
          <div><b>Control heights</b>36 · 44 · 52</div>
          <div><b>Type</b>11 sm · 12 md · 14 lg</div>
          <div><b>Edges</b>1 px shape · 3 px elevation</div>
        </div>
        <p class="board-status" role="status" aria-live="polite">Interact with the specimens above.</p>
      </section>
    </section>
  `;
}

const columns = document.getElementById('board-columns');
columns.innerHTML = buildPanel('light') + buildPanel('dark');

const root = document.getElementById('root');

// Toolbar actions
document.querySelectorAll('[data-view]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const view = btn.dataset.view;
    columns.className = 'board-columns' + (view === 'both' ? '' : ` only-${view}`);
    document.querySelectorAll('[data-view]').forEach((other) => {
      other.setAttribute('aria-pressed', String(other === btn));
    });
  });
});

document.querySelector('[data-fallback]')?.addEventListener('click', (e) => {
  const on = root.classList.toggle('solid-edges');
  e.currentTarget.setAttribute('aria-pressed', String(on));
  e.currentTarget.textContent = `Solid edge fallback: ${on ? 'on' : 'off'}`;
});

document.querySelector('[data-contour]')?.addEventListener('click', (e) => {
  const off = root.classList.toggle('contour-off');
  e.currentTarget.setAttribute('aria-pressed', String(!off));
  e.currentTarget.textContent = `Contour light: ${off ? 'off' : 'on'}`;
});

// Per-board wiring once components upgrade
customElements.whenDefined('ui-input').then(() => {
  document.querySelectorAll('ui-input[data-validate-init]').forEach((input) => {
    input.validate?.();
  });
});

document.querySelectorAll('.sb').forEach((panel) => {
  const theme = panel.dataset.theme;
  const statusEl = panel.querySelector('.board-status');

  // Signature interactive state button
  const sigAction = panel.querySelector('.signature-action');
  const sigFeedback = panel.querySelector('.demo-feedback');
  let sigTimer;
  sigAction?.addEventListener('click', () => {
    if (sigAction.getAttribute('aria-busy') === 'true') return;
    clearTimeout(sigTimer);
    sigAction.setAttribute('aria-busy', 'true');
    sigAction.setAttribute('aria-disabled', 'true');
    sigAction.dataset.state = 'saving';
    sigAction.querySelector('.word').textContent = 'Saving changes';
    sigFeedback.textContent = 'Saving changes in this preview.';
    sigTimer = setTimeout(() => {
      sigAction.setAttribute('aria-busy', 'false');
      sigAction.removeAttribute('aria-disabled');
      sigAction.dataset.state = 'saved';
      sigAction.querySelector('.word').textContent = 'Changes saved';
      sigAction.querySelector('.status-window').innerHTML = ICONS.check;
      sigFeedback.textContent = 'Changes saved in this preview.';
      sigTimer = setTimeout(() => {
        sigAction.dataset.state = 'ready';
        sigAction.querySelector('.word').textContent = 'Save changes';
        sigAction.querySelector('.status-window').innerHTML = ICONS.arrow;
      }, 2200);
    }, 800);
  });

  // Specimen status readout
  panel.addEventListener('click', (e) => {
    const statusTarget = e.target.closest('[data-status-msg]');
    if (statusTarget && !statusTarget.hasAttribute('disabled') && !statusTarget.hasAttribute('loading')) {
      statusEl.textContent = statusTarget.dataset.statusMsg;
    }

    const bgBtn = e.target.closest('[data-bg]');
    if (bgBtn) {
      const controls = bgBtn.parentElement;
      controls.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === bgBtn)));
      controls.nextElementSibling.className = `elevation-stage ${bgBtn.dataset.bg}`;
    }

    const openModalBtn = e.target.closest('[data-open-modal]');
    if (openModalBtn) {
      const modal = document.getElementById(`${openModalBtn.dataset.openModal}-modal`);
      if (modal) {
        panel._modalTrigger = openModalBtn;
        modal.open = true;
      }
    }

    if (e.target.closest('[data-close-modal]') || e.target.closest('[data-confirm-modal]')) {
      const modal = e.target.closest('ui-modal');
      if (modal) modal.open = false;
      if (e.target.closest('[data-confirm-modal]')) {
        statusEl.textContent = 'Workspace changes saved in this preview.';
      }
      panel._modalTrigger?.focus?.();
    }

    const snackBtn = e.target.closest('[data-show-snackbar]');
    if (snackBtn) {
      const snack = document.getElementById(`${theme}-live-snack`);
      snack?.show?.({ message: 'Workspace changes saved.', duration: 3500 });
      const msg = panel.querySelector('[data-snack-status]');
      if (msg) msg.textContent = 'Snackbar displayed.';
    }

    const toastBtn = e.target.closest('[data-show-toast]');
    if (toastBtn) {
      let toast = panel.querySelector('.live-board-toast');
      if (!toast) {
        toast = document.createElement('ui-toast');
        toast.className = 'live-board-toast';
        panel.appendChild(toast);
      }
      toast.variant = 'success';
      toast.title = 'Invitation sent';
      toast.description = 'Alex can now join Silica Studio.';
      toast.duration = 4000;
      const msg = panel.querySelector('[data-toast-status]');
      if (msg) msg.textContent = 'Toast notification shown.';
    }
  });

  // Live Stepper navigation
  const stepper = document.getElementById(`${theme}-stepper`);
  const backBtn = panel.querySelector(`[data-step-back="${theme}"]`);
  const nextBtn = panel.querySelector(`[data-step-next="${theme}"]`);
  const syncStepper = () => {
    if (!stepper || !backBtn || !nextBtn) return;
    backBtn.disabled = stepper.active === 0;
    nextBtn.textContent = stepper.active >= 2 ? 'Start again' : 'Continue';
  };
  backBtn?.addEventListener('click', () => {
    stepper?.prev?.();
    syncStepper();
  });
  nextBtn?.addEventListener('click', () => {
    if (!stepper) return;
    if (stepper.active >= 2) stepper.reset?.();
    else stepper.next?.();
    syncStepper();
  });
  stepper?.addEventListener('ui-step-change', syncStepper);
});
