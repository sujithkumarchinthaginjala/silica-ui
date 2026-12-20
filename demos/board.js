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
  const numPrefix = (n) => String(n).padStart(2, '0');
  const titleLabel =
    theme === 'dark' ? '02 / Graphite' :
      theme === 'atelier' ? '03 / Atelier' :
        theme === 'nocturne' ? '04 / Nocturne' :
          '01 / Chalk';
  const themeSubtitle =
    theme === 'dark' ? 'DARK · COOL NEUTRAL' :
      theme === 'atelier' ? 'LIGHT · WARM MINERAL' :
        theme === 'nocturne' ? 'DARK · WARM MINERAL' :
          'LIGHT · COOL NEUTRAL';
  const paletteStory = theme === 'atelier' ? `
      <section class="palette-story">
        <small>THEME 03 / AN INTERIOR IN COLOR</small>
        <h3>Limestone. Walnut. Fired clay.</h3>
        <p>Warm mineral surfaces, deep brown text, and terracotta actions. Brass defines focus; olive carries success. The component geometry remains Silica.</p>
        <div class="material-palette" aria-label="Atelier material palette">
          <span style="background:var(--sil-canvas)" title="Limestone canvas"></span>
          <span style="background:var(--sil-surface)" title="Ivory surface"></span>
          <span style="background:var(--sil-text)" title="Walnut text"></span>
          <span style="background:var(--sil-accent)" title="Terracotta action"></span>
          <span style="background:var(--sil-focus)" title="Brass focus"></span>
          <span style="background:var(--success)" title="Olive success"></span>
        </div>
      </section>
  ` : theme === 'nocturne' ? `
      <section class="palette-story">
        <small>THEME 04 / A STUDY AFTER HOURS</small>
        <h3>Smoked walnut. Mineral stone. Patinated teal.</h3>
        <p>Warm walnut walls meet cool stone and patinated metal. The canvas stays warm; slate-green surfaces and mineral-white text create a cooler reading space. Teal marks actions, with sage, rose and amber for semantic states.</p>
        <div class="material-palette" aria-label="Nocturne material palette">
          <span style="background:var(--sil-canvas)" title="Smoked walnut canvas"></span>
          <span style="background:var(--sil-surface)" title="Cool slate surface"></span>
          <span style="background:var(--sil-text)" title="Mineral-white text"></span>
          <span style="background:var(--sil-accent)" title="Patinated teal action"></span>
          <span style="background:var(--success)" title="Sage success"></span>
          <span style="background:var(--danger)" title="Rose error"></span>
        </div>
      </section>
  ` : '';

  return `
    <section class="sb ${theme}-board" data-theme="${theme}" aria-label="${theme} component specimens">
      <div class="theme-heading">
        <h2>${titleLabel}</h2>
        <span>${themeSubtitle}</span>
      </div>
      ${paletteStory}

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
        ${specHeader(numPrefix(1), 'Button', 'sil-button')}
        <div class="variants">
          <sil-button variant="primary" data-status-msg="Primary action selected"><sil-icon slot="icon" name="plus"></sil-icon>Create workspace</sil-button>
          <sil-button variant="secondary" data-status-msg="Secondary action selected">Secondary</sil-button>
          <sil-button variant="ghost" data-status-msg="Quiet action selected">Quiet action<sil-icon slot="suffix" name="arrow-right"></sil-icon></sil-button>
          <sil-button variant="danger" data-status-msg="Danger action selected">Archive</sil-button>
          <sil-button icon variant="secondary" aria-label="Add workspace" data-status-msg="Icon button selected"><sil-icon slot="icon" name="plus"></sil-icon></sil-button>
        </div>
        <div class="states">
          <div class="state"><sil-button variant="primary" data-status-msg="Button rest activated">Continue</sil-button><span class="state-tag">rest</span></div>
          <div class="state"><sil-button class="spec-hover" variant="primary" data-status-msg="Button hover specimen activated">Continue</sil-button><span class="state-tag">hover / specimen</span></div>
          <div class="state"><sil-button class="spec-pressed" variant="primary" data-status-msg="Button pressed specimen activated">Continue</sil-button><span class="state-tag">pressed / specimen</span></div>
          <div class="state"><sil-button class="spec-focus" variant="primary" data-status-msg="Button focus specimen activated">Continue</sil-button><span class="state-tag">focus / specimen</span></div>
          <div class="state"><sil-button disabled>Continue</sil-button><span class="state-tag">disabled</span></div>
          <div class="state"><sil-button loading>Saving</sil-button><span class="state-tag">loading</span></div>
        </div>
        <div class="sizing">
          <sil-button size="sm" data-status-msg="Small size (36 px)">Small</sil-button>
          <sil-button size="md" data-status-msg="Medium size (44 px)">Medium</sil-button>
          <sil-button size="lg" data-status-msg="Large size (52 px)">Large</sil-button>
        </div>
        <p class="sizes-note">36 / 44 / 52 px · one size contract for buttons and fields</p>
      </section>

      <section class="spec" data-component="input">
        ${specHeader(numPrefix(2), 'Input', 'sil-input')}
        <div class="fields">
          <sil-input id="${theme}-name" label="Workspace name" value="Silica Studio" helper="Default · persistent label" placeholder="Workspace name"></sil-input>
          <sil-input id="${theme}-focus" class="spec-focus" label="Workspace name" value="Silica Studio" helper="Focus specimen · halo & edge" placeholder="Workspace name"></sil-input>
          <sil-input id="${theme}-email" type="email" label="Contact email" value="team@" error="Enter a complete email address." placeholder="you@company.com"></sil-input>
          <sil-input id="${theme}-valid" data-validate-init label="Workspace URL" value="silica-studio" pattern="^(?:[a-z0-9]|-)+$" required helper="Available in this workspace." placeholder="slug"></sil-input>
          <sil-input id="${theme}-search" type="search" label="Search" placeholder="Search components…" clearable helper="Empty · search field"></sil-input>
          <sil-input id="${theme}-disabled" label="Managed domain" value="silica.studio" disabled helper="Managed by your administrator." placeholder="domain"></sil-input>
        </div>
      </section>

      <section class="spec" data-component="card">
        ${specHeader(numPrefix(3), 'Card', 'sil-card')}
        <div class="card-pair">
          <sil-card card-id="${theme}-card-default">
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
              <sil-button size="sm" data-status-msg="Card action selected">Open<sil-icon slot="suffix" name="arrow-right"></sil-icon></sil-button>
            </div>
          </sil-card>

          <sil-card card-id="${theme}-card-selected" selected>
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
              <sil-button size="sm" data-status-msg="Selected card action selected">Open<sil-icon slot="suffix" name="arrow-right"></sil-icon></sil-button>
            </div>
          </sil-card>
        </div>
        <p class="spec-note">Flat at rest. A top index notch anchors the container; selection extends the notch.</p>
      </section>

      <section class="spec" data-component="dropdown">
        ${specHeader(numPrefix(4), 'Dropdown / Popover', 'sil-select')}
        <div class="stage-controls">
          <span>BACKGROUND TEST</span>
          <button type="button" data-bg="plain" aria-pressed="true">Canvas</button>
          <button type="button" data-bg="tinted" aria-pressed="false">Tint</button>
          <button type="button" data-bg="split" aria-pressed="false">Split</button>
        </div>
        <div class="elevation-stage">
          <div class="popover-layout">
            <sil-select id="${theme}-dropdown" value="team" variant="accent" aria-label="Workspace plan">
              <option value="personal">Personal</option>
              <option value="team" data-meta="Active">Team</option>
              <option value="business">Business</option>
              <option value="enterprise" disabled>Enterprise</option>
            </sil-select>
          </div>
          <span class="edge-caption">1 px contour / two quiet arcs / no moving shine</span>
        </div>
        <p class="spec-note">Two short, stationary arcs reveal the lift when opened. Most of the perimeter stays neutral; text sits on a matte raised surface.</p>
      </section>

      <section class="spec" data-component="modal">
        ${specHeader(numPrefix(5), 'Dialog / Modal', 'sil-dialog')}
        <div class="elevation-stage dialog-stage">
          <div class="raised dialog-sample">
            <span class="contour-light" aria-hidden="true"></span>
            <div class="dialog-inner">
              <div class="dialog-symbol">${ICONS.check}</div>
              <h4>Save workspace changes?</h4>
              <p>These changes will be visible to everyone in Silica Studio.</p>
            </div>
            <div class="dialog-foot">
              <sil-button variant="secondary" data-status-msg="Static cancel specimen">Cancel</sil-button>
              <sil-button variant="primary" data-status-msg="Static confirmation specimen">Save changes</sil-button>
            </div>
          </div>
        </div>
        <div class="live-row">
          <sil-button variant="secondary" data-open-modal="${theme}">Try confirmation<sil-icon slot="suffix" name="arrow-right"></sil-icon></sil-button>
          <span class="state-tag">Focus containment · Escape · return</span>
        </div>
        <sil-dialog id="${theme}-modal" size="md" placement="center" view="confirm" title="Save workspace changes?" description="Silica Studio confirmation">
          <sil-dialog-view name="confirm">
            <div class="modal-copy">
              <p>These changes will be visible to everyone in Silica Studio.</p>
            </div>
            <div slot="footer" class="dialog-foot" style="border-top:0;padding:8px 0 0">
              <sil-button variant="secondary" data-close-modal>Cancel</sil-button>
              <sil-button variant="primary" data-confirm-modal>Save changes</sil-button>
            </div>
          </sil-dialog-view>
        </sil-dialog>
      </section>

      <section class="spec" data-component="accordion">
        ${specHeader(numPrefix(6), 'Accordion', 'sil-accordion')}
        <sil-accordion variant="separated" size="md">
          <sil-accordion-item value="access" heading="Who can access this workspace?" meta="01" open>
            <p>Invited members can view shared projects. Owners manage permissions and billing.</p>
          </sil-accordion-item>
          <sil-accordion-item value="plan" heading="Can I change my plan later?" meta="02">
            <p>Yes. You can change the plan from workspace settings whenever your team needs to.</p>
          </sil-accordion-item>
          <sil-accordion-item value="storage" heading="Where is my data stored?" meta="03">
            <p>This is a local live specimen board. All state remains in your current browser tab.</p>
          </sil-accordion-item>
        </sil-accordion>
      </section>

      <section class="spec" data-component="carousel">
        ${specHeader(numPrefix(7), 'Carousel', 'sil-carousel')}
        <sil-carousel loop label="${theme} surface principles">
          <sil-carousel-slide>
            <div class="slide-box">
              <span class="slide-index">01 / SURFACE</span>
              <h4>Make room for the work.</h4>
              <p>Matte surfaces support readable content without visual noise.</p>
            </div>
          </sil-carousel-slide>
          <sil-carousel-slide>
            <div class="slide-box">
              <span class="slide-index">02 / SHAPE</span>
              <h4>A familiar silhouette.</h4>
              <p>Asymmetric corners connect every component in the family.</p>
            </div>
          </sil-carousel-slide>
          <sil-carousel-slide>
            <div class="slide-box">
              <span class="slide-index">03 / ELEVATION</span>
              <h4>A trace of light.</h4>
              <p>Temporary layers reveal their lift through a restrained contour.</p>
            </div>
          </sil-carousel-slide>
        </sil-carousel>
      </section>

      <section class="spec" data-component="checkbox">
        ${specHeader(numPrefix(8), 'Checkbox', 'sil-checkbox')}
        <fieldset class="choice-group">
          <legend>Workspace notifications</legend>
          <sil-checkbox checked>Product updates</sil-checkbox>
          <sil-checkbox>Weekly activity summary</sil-checkbox>
          <sil-checkbox indeterminate>Some projects selected</sil-checkbox>
          <sil-checkbox disabled>Security alerts (managed)</sil-checkbox>
        </fieldset>
      </section>

      <section class="spec" data-component="radio">
        ${specHeader(numPrefix(9), 'Radio', 'sil-radio')}
        <sil-radio-group name="${theme}-visibility" value="private" label="Default project visibility">
          <sil-radio value="private">Private to invited members</sil-radio>
          <sil-radio value="workspace">Everyone in the workspace</sil-radio>
          <sil-radio value="public" disabled>Public link (unavailable)</sil-radio>
        </sil-radio-group>
      </section>

      <section class="spec" data-component="tabs">
        ${specHeader(numPrefix(10), 'Tabs', 'sil-tabs')}
        <sil-tabs value="overview">
          <sil-tab-panel value="overview" label="Overview">
            <h4 style="font-size:14px;font-weight:550;margin-bottom:6px">Your workspace, together.</h4>
            <p style="font-size:12px;color:var(--sil-muted)">Manage the shared space for your team and keep project defaults consistent.</p>
          </sil-tab-panel>
          <sil-tab-panel value="members" label="Members">
            <h4 style="font-size:14px;font-weight:550;margin-bottom:6px">8 members</h4>
            <p style="font-size:12px;color:var(--sil-muted)">Two owners and six collaborators have access to this workspace.</p>
          </sil-tab-panel>
          <sil-tab-panel value="activity" label="Activity">
            <h4 style="font-size:14px;font-weight:550;margin-bottom:6px">Everything is up to date.</h4>
            <p style="font-size:12px;color:var(--sil-muted)">The workspace settings were updated today.</p>
          </sil-tab-panel>
        </sil-tabs>
      </section>

      <section class="spec" data-component="stepper">
        ${specHeader(numPrefix(11), 'Stepper', 'sil-stepper')}
        <sil-stepper id="${theme}-stepper" active="0" label="${theme} workspace creation">
          <sil-step step-id="details" label="Details"></sil-step>
          <sil-step step-id="members" label="Members"></sil-step>
          <sil-step step-id="review" label="Review"></sil-step>
          <sil-step-panel step-id="details">
            <h4 style="font-size:14px;margin-bottom:6px">Name your workspace</h4>
            <p style="font-size:12px;color:var(--sil-muted)">Start with the details your team will recognize.</p>
          </sil-step-panel>
          <sil-step-panel step-id="members">
            <h4 style="font-size:14px;margin-bottom:6px">Bring your team</h4>
            <p style="font-size:12px;color:var(--sil-muted)">Invite collaborators and assign workspace roles.</p>
          </sil-step-panel>
          <sil-step-panel step-id="review">
            <h4 style="font-size:14px;margin-bottom:6px">Ready to create</h4>
            <p style="font-size:12px;color:var(--sil-muted)">Review your details before creating the workspace.</p>
          </sil-step-panel>
        </sil-stepper>
        <div class="step-actions">
          <sil-button size="sm" variant="secondary" data-step-back="${theme}" disabled>Back</sil-button>
          <sil-button size="sm" variant="secondary" data-step-next="${theme}">Continue</sil-button>
        </div>
      </section>

      <section class="spec" data-component="snackbar">
        ${specHeader(numPrefix(12), 'Snackbar', 'sil-snackbar')}
        <div class="notice-stage">
          <sil-snackbar inline open duration="0" message="Workspace changes saved."></sil-snackbar>
        </div>
        <div class="notice-demo-actions">
          <sil-button size="sm" variant="secondary" data-show-snackbar="${theme}">Show snackbar</sil-button>
        </div>
        <p class="demo-result" data-snack-status role="status"></p>
        <sil-snackbar id="${theme}-live-snack" position="bottom-center" duration="4000" message="Workspace changes saved."></sil-snackbar>
      </section>

      <section class="spec" data-component="toast">
        ${specHeader(numPrefix(13), 'Toast', 'sil-toast')}
        <div class="notice-stage">
          <sil-toast inline variant="success" duration="0" title="Invitation sent" description="Alex can now join Silica Studio."></sil-toast>
        </div>
        <div class="notice-demo-actions">
          <sil-button size="sm" variant="secondary" data-show-toast="${theme}">Show toast</sil-button>
        </div>
        <p class="demo-result" data-toast-status role="status"></p>
      </section>

      <section class="spec" data-component="toggle">
        ${specHeader(numPrefix(14), 'Toggle', 'sil-switch')}
        <div class="toggle-stack">
          <sil-switch checked description="Receive important workspace updates.">Email notifications</sil-switch>
          <sil-switch description="A quiet summary every Monday.">Weekly digest</sil-switch>
          <sil-switch checked disabled description="Managed by your organization.">Audit logging</sil-switch>
        </div>
      </section>

      <div class="new-family" id="${theme}-new-family">
        <small>DATA, LOADING &amp; FEEDBACK</small>
        <h3>Data, waiting, and what comes next.</h3>
        <p>Tables stay quiet. Loading follows the seam. Feedback uses shape and words as well as color.</p>
      </div>

      <section class="spec" data-component="table">
        ${specHeader(numPrefix(15), 'Table & data table', 'sil-table')}
        <p class="subhead">Table</p>
        <sil-table id="${theme}-billing-table" caption="Workspace usage / December"></sil-table>
        <p class="subhead">Data table</p>
        <sil-table id="${theme}-members-table" caption="Workspace members" searchable sortable selectable paginated page-size="4" filter-column="status" filter-label="All statuses"></sil-table>
      </section>

      <section class="spec" data-component="skeleton">
        ${specHeader(numPrefix(16), 'Skeleton', 'sil-skeleton')}
        <div class="skeleton-controls">
          <sil-button size="sm" variant="secondary" data-skel-layout="${theme}:profile">Profile layout</sil-button>
          <sil-button size="sm" variant="secondary" data-skel-layout="${theme}:table">Table layout</sil-button>
          <sil-button size="sm" variant="secondary" data-skel-reveal="${theme}">Reveal content</sil-button>
        </div>
        <sil-skeleton id="${theme}-skeleton" variant="profile">
          <div style="display:flex;align-items:center;gap:12px;">
            <span style="display:grid;place-items:center;width:36px;height:36px;border-radius:10px 3px 10px 3px;background:var(--sil-accent-soft);color:var(--sil-accent);font-size:12px;">AM</span>
            <div><strong style="display:block;font-size:12px;">Alex Morgan</strong><small style="font-size:10px;color:var(--sil-muted);">Workspace owner</small></div>
          </div>
          <p style="margin-top:16px;color:var(--sil-muted);font-size:12px;line-height:1.7;">Manage projects, invite collaborators, and keep your workspace organized.</p>
        </sil-skeleton>
      </section>

      <section class="spec" data-component="loader-progress">
        ${specHeader(numPrefix(17), 'Loader & progress', 'sil-loader / sil-progress')}
        <div class="loader-grid">
          <div class="loader-tile"><sil-loader size="sm" label="Saving changes"></sil-loader><small>Inline / 20 px</small></div>
          <div class="loader-tile"><sil-loader size="md"></sil-loader><small>Panel / 38 px</small></div>
        </div>
        <sil-loader size="lg" variant="card" label="Opening your workspace" description="Preparing projects and preferences..."></sil-loader>
        <div class="progress-demo">
          <sil-progress id="${theme}-progress" variant="contour" label="Uploading 4 files" value="60" show-value></sil-progress>
          <div class="progress-actions">
            <sil-button size="sm" variant="secondary" data-progress-run="${theme}">Run demo</sil-button>
            <sil-button size="sm" variant="secondary" data-progress-reset="${theme}">Reset</sil-button>
          </div>
        </div>
      </section>

      <section class="spec" data-component="badge">
        ${specHeader(numPrefix(18), 'Status badge', 'sil-badge')}
        <div class="badge-row">
          <sil-badge variant="success">Active</sil-badge>
          <sil-badge variant="warning">Pending</sil-badge>
          <sil-badge variant="danger">Failed</sil-badge>
          <sil-badge variant="info">In progress</sil-badge>
          <sil-badge variant="neutral">Draft</sil-badge>
        </div>
      </section>

      <section class="spec" data-component="alert">
        ${specHeader(numPrefix(19), 'Inline alert', 'sil-alert')}
        <div class="demo-stack">
          <sil-alert variant="info" description="Workspace defaults apply to all new projects."></sil-alert>
          <sil-alert variant="warning" description="Storage is nearly full (90 GB of 100 GB used).">
            <sil-button slot="actions" size="sm" variant="secondary" data-status-msg="Storage review opened.">Review storage</sil-button>
          </sil-alert>
          <sil-alert variant="success" description="All semantic pairs synchronized across themes." dismissible></sil-alert>
          <sil-alert variant="danger" description="Deployment blocked until failing token checks pass."></sil-alert>
        </div>
      </section>

      <section class="spec" data-component="empty">
        ${specHeader(numPrefix(20), 'Empty state', 'sil-empty')}
        <sil-empty heading="No projects yet" description="Create a project to give your team a shared place to start.">
          <sil-button size="sm" variant="secondary" data-status-msg="Create project selected.">Create first project</sil-button>
        </sil-empty>
      </section>

      <div class="new-family" id="${theme}-utility-family">
        <small>NAVIGATION &amp; INPUT</small>
        <h3>Less friction. More control.</h3>
        <p>Eight additions shaped for everyday work. Keyboard-first interactions, quiet boundaries, and the same Silica silhouette.</p>
      </div>

      <section class="spec" data-component="command">
        ${specHeader(numPrefix(21), 'Command search', 'sil-command')}
        <sil-command id="${theme}-command" label="Find an action" placeholder="Search workspace actions...">
          <sil-command-item value="create" shortcut="New">Create project</sil-command-item>
          <sil-command-item value="invite" shortcut="Team">Invite member</sil-command-item>
          <sil-command-item value="settings" shortcut="Settings">Open workspace settings</sil-command-item>
          <sil-command-item value="billing" shortcut="Billing">View billing</sil-command-item>
        </sil-command>
      </section>

      <section class="spec" data-component="drawer">
        ${specHeader(numPrefix(22), 'Drawer / Sheet', 'sil-drawer')}
        <div class="drawer-summary">
          <div>
            <strong>Project preferences</strong>
            <p>Edit details while keeping your place.</p>
          </div>
          <sil-button size="sm" variant="secondary" data-open-drawer="${theme}">Open settings</sil-button>
        </div>
        <sil-drawer id="${theme}-drawer" heading="Project preferences" description="Changes apply to this project.">
          <sil-input label="Project name" value="Silica Studio"></sil-input>
          <div>
            <label for="${theme}-drawer-access" style="display:block;font-size:12px;font-weight:550;margin-bottom:8px;">Default access</label>
            <select id="${theme}-drawer-access" class="drawer-select">
              <option>Invited members</option>
              <option>Workspace members</option>
            </select>
          </div>
          <sil-switch checked description="Share project updates with your team.">Notify collaborators</sil-switch>
          <div slot="footer" style="display:flex;gap:8px;">
            <sil-button size="sm" variant="secondary" data-close-drawer="${theme}">Cancel</sil-button>
            <sil-button size="sm" variant="primary" data-save-drawer="${theme}">Save preferences</sil-button>
          </div>
        </sil-drawer>
      </section>

      <section class="spec" data-component="slider">
        ${specHeader(numPrefix(23), 'Slider', 'sil-slider')}
        <sil-slider label="Preview scale" min="0" max="100" step="5" value="60" unit="%" ticks helper="A narrow asymmetric thumb marks the value. Use arrow keys for precise adjustment."></sil-slider>
      </section>

      <section class="spec" data-component="number-field">
        ${specHeader(numPrefix(24), 'Number field', 'sil-number-field')}
        <sil-number-field label="Team seats" min="1" max="50" step="1" value="8" helper="1 to 50 seats. Type a value or use the adjacent controls."></sil-number-field>
      </section>

      <section class="spec" data-component="tag-input">
        ${specHeader(numPrefix(25), 'Tag input', 'sil-tag-input')}
        <sil-tag-input label="Project labels" value="Design,Frontend" max="6" helper="Press Enter to add. Up to 6 unique labels."></sil-tag-input>
      </section>

      <section class="spec" data-component="file-picker">
        ${specHeader(numPrefix(26), 'File picker', 'sil-file-picker')}
        <sil-file-picker multiple max-files="5" max-size="10485760"></sil-file-picker>
      </section>

      <section class="spec" data-component="textarea">
        ${specHeader(numPrefix(27), 'Textarea', 'sil-textarea')}
        <sil-textarea label="Project description" maxlength="240" show-count placeholder="What is your team working on?" helper="A short introduction for collaborators."></sil-textarea>
      </section>

      <section class="spec" data-component="tooltip">
        ${specHeader(numPrefix(28), 'Tooltip', 'sil-tooltip')}
        <sil-tooltip text="Visible to invited members only.">
          <sil-button size="sm" variant="secondary">What does private mean?</sil-button>
        </sil-tooltip>
        <p class="sizes-note">Available on hover, keyboard focus, or tap. Escape dismisses it.</p>
      </section>

      <div class="new-family" id="${theme}-visual-family">
        <small>INFORMATION &amp; STRUCTURE / STUDY 09</small>
        <h3>A clearer view.</h3>
        <p>Measured graphics. Quiet navigation. Space for what comes next.</p>
      </div>

      <section class="spec" data-component="line-chart">
        ${specHeader(numPrefix(29), 'Trend / line chart', 'sil-line-chart')}
        <sil-line-chart id="${theme}-line-chart" title="Workspace activity" subtitle="Completed tasks · sample data" unit="tasks completed"></sil-line-chart>
      </section>

      <section class="spec" data-component="bar-chart">
        ${specHeader(numPrefix(30), 'Comparison / target bars', 'sil-bar-chart')}
        <sil-bar-chart id="${theme}-bar-chart" title="Capacity by team" subtitle="Percent of weekly capacity · sample data" target="75" note="The small dashed marker shows the 75% planning target."></sil-bar-chart>
      </section>

      <section class="spec" data-component="ring-chart">
        ${specHeader(numPrefix(31), 'Composition / ring chart', 'sil-ring-chart')}
        <sil-ring-chart id="${theme}-ring-chart" title="A place for every file" subtitle="Storage allocation · sample data" total-label="100 GB total" center-value="82" center-unit=" GB" center-caption="OF 100 GB USED"></sil-ring-chart>
      </section>

      <section class="spec" data-component="activity-grid">
        ${specHeader(numPrefix(32), 'Activity / heatmap', 'sil-activity-grid')}
        <sil-activity-grid id="${theme}-activity-grid" title="Small steps, every day" subtitle="Daily contributions · 1–28 November · sample data" month="November"></sil-activity-grid>
      </section>

      <section class="spec" data-component="header">
        ${specHeader(numPrefix(33), 'Header / navigation', 'sil-header')}
        <sil-header id="${theme}-header" brand="silica" active="Overview" context="Studio workspace" meta="Personal plan">
          <sil-button slot="actions" size="sm" variant="secondary">New project</sil-button>
          <h4 style="font-size:18px;font-weight:500;margin-bottom:6px">Good work starts here.</h4>
          <p style="font-size:12px;color:var(--sil-muted)">Your workspace, at a glance. Switch sections above to explore the header.</p>
        </sil-header>
      </section>

      <section class="spec" data-component="footer">
        ${specHeader(numPrefix(34), 'Footer / editorial', 'sil-footer')}
        <sil-footer headline="Room for your next good idea." wordmark="silica" tagline="SHAPED FOR EVERYDAY WORK" copyright="© 2026 Silica UI" note="Component study">
          <a href="#${theme}-visual-family">Charts</a>
          <a href="#${theme}-new-family">Data</a>
          <a href="#${theme}-utility-family">Controls</a>
        </sil-footer>
      </section>

      <div class="new-family" id="${theme}-input-family">
        <small>COMPOSABLE CONTROLS / STUDY 10</small>
        <h3>Familiar tasks. Silica character.</h3>
        <p>Six missing patterns, shaped with the same surfaces, spacing and asymmetric details.</p>
      </div>

      <section class="spec" data-component="combobox">
        ${specHeader(numPrefix(35), 'Combobox', 'sil-combobox')}
        <sil-combobox id="${theme}-combobox" label="Assign a project owner" placeholder="Search teammates" helper="Type a name. Use ↑ ↓ to browse and Enter to choose."></sil-combobox>
      </section>

      <section class="spec" data-component="otp">
        ${specHeader(numPrefix(36), 'Input OTP', 'sil-otp')}
        <sil-otp label="Six-digit verification code" helper="Enter or paste any six digits."></sil-otp>
      </section>

      <section class="spec" data-component="avatar">
        ${specHeader(numPrefix(37), 'Avatar / team group', 'sil-avatar / sil-avatar-group')}
        <sil-avatar-group heading="Made together." caption="5 people in the project" overflow="2">
          <sil-avatar name="Alex Morgan"></sil-avatar>
          <sil-avatar name="Casey Chen" tone="accent"></sil-avatar>
          <sil-avatar name="Drew Patel" tone="muted"></sil-avatar>
          <div slot="details">Jamie Park · Frontend<br>Sam Rivera · Research</div>
        </sil-avatar-group>
      </section>

      <section class="spec" data-component="breadcrumb">
        ${specHeader(numPrefix(38), 'Breadcrumb', 'sil-breadcrumb')}
        <sil-breadcrumb aria-label="${theme} project path">
          <sil-breadcrumb-item value="workspace">Workspace</sil-breadcrumb-item>
          <sil-breadcrumb-item value="projects">Projects</sil-breadcrumb-item>
          <sil-breadcrumb-item current>Silica Studio</sil-breadcrumb-item>
        </sil-breadcrumb>
      </section>

      <section class="spec" data-component="pagination">
        ${specHeader(numPrefix(39), 'Pagination', 'sil-pagination')}
        <div style="display:grid;gap:12px;justify-items:start;">
          <sil-pagination page="3" total-pages="12" aria-label="${theme} pagination"></sil-pagination>
          <sil-pagination size="sm" page="2" total-pages="8" hide-labels aria-label="${theme} compact pagination"></sil-pagination>
        </div>
      </section>

      <section class="spec" data-component="theme-switch">
        ${specHeader(numPrefix(40), 'Theme switch', 'sil-theme-switch')}
        <div style="display:grid;gap:12px;justify-items:start;">
          <sil-theme-switch value="${theme}" no-apply no-sync aria-label="${theme} polarity switch"></sil-theme-switch>
          <sil-theme-switch mode="pair" pair="warm" value="${theme === 'nocturne' ? 'nocturne' : 'atelier'}" no-apply no-sync aria-label="${theme} warm pair switch"></sil-theme-switch>
          <sil-theme-switch mode="all" value="${theme}" no-apply no-sync aria-label="${theme} all themes switch"></sil-theme-switch>
        </div>
      </section>

      <section class="spec" data-component="menu">
        ${specHeader(numPrefix(41), 'Option & tree menu', 'sil-menu')}
        <div style="display:grid;gap:12px;justify-items:start;width:100%;">
          <sil-menu id="${theme}-opt-menu" label="Project options" aria-label="${theme} project options"></sil-menu>
          <sil-menu id="${theme}-tree-menu" mode="tree" heading="Explorer" value="ui-button" aria-label="${theme} file explorer"></sil-menu>
        </div>
      </section>

      <section class="spec" data-component="essentials">
        ${specHeader(numPrefix(42), 'Minimal essentials', 'sil-divider / copy-button / collapsible / popover / kbd / timeline / code-block')}
        <div style="display:grid;gap:14px;width:100%;justify-items:start;">
          <sil-divider label="or continue with"></sil-divider>
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
            <sil-copy-button value="npm install silica-ui" label="Copy install"></sil-copy-button>
            <sil-popover label="Popover">
              <div style="font-size:12px;line-height:1.5;">
                <strong style="display:block;margin-bottom:4px;color:var(--sil-text);">Minimal panel</strong>
                Clean matte border, zero contour glow, Escape to close.
              </div>
            </sil-popover>
          </div>
          <sil-collapsible heading="What is included in 1.1.1?" style="width:100%;">
            Zero runtime dependencies, 72 custom elements, full FormData support, and WCAG AA verified across all four themes.
          </sil-collapsible>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;color:var(--sil-muted);">
            <span>Shortcuts:</span>
            <sil-kbd keys="⌘,K"></sil-kbd>
            <sil-kbd keys="Ctrl,Shift,P" size="sm"></sil-kbd>
            <sil-kbd>Esc</sil-kbd>
          </div>
          <sil-timeline id="${theme}-timeline" aria-label="${theme} release timeline" style="width:100%;"></sil-timeline>
          <sil-code-block filename="install.ts" language="ts" line-numbers code="import { setTheme } from 'silica-ui';\nimport 'silica-ui/register/button';\n\nsetTheme('nocturne');" style="width:100%;"></sil-code-block>
        </div>
      </section>

      <section class="spec" data-component="input-group">
        ${specHeader(numPrefix(39), 'Input group', 'sil-input-group')}
        <sil-input-group label="Workspace address" prefix="silica.space/" value="design-studio" action-label="Check" pattern="[a-z0-9\\-]+" helper="Lowercase letters, numbers and hyphens."></sil-input-group>
      </section>

      <section class="spec" data-component="resizable">
        ${specHeader(numPrefix(40), 'Resizable', 'sil-resizable')}
        <sil-resizable value="40" min="25" max="65" label="${theme} workspace panes">
          <div slot="start">
            <small style="font-size:9px;letter-spacing:1px;color:var(--sil-muted)">EXPLORER</small>
            <h4 style="font-weight:500;font-size:14px;margin:12px 0 8px">Project notes</h4>
            <p style="font-size:11px;line-height:1.7;color:var(--sil-muted)">Overview<br>Design principles<br>Release checklist</p>
          </div>
          <div slot="end">
            <small style="font-size:9px;letter-spacing:1px;color:var(--sil-muted)">PREVIEW</small>
            <h4 style="font-weight:500;font-size:14px;margin:12px 0 8px">Space that adapts.</h4>
            <p style="font-size:11px;line-height:1.7;color:var(--sil-muted)">Give the content you are working on a little more room.</p>
          </div>
        </sil-resizable>
      </section>

      <section class="spec" data-component="icon">
        ${specHeader(numPrefix(41), 'Icons', 'sil-icon')}
        <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:16px;">
          <sil-icon name="spark" size="sm"></sil-icon>
          <sil-icon name="spark" size="md"></sil-icon>
          <sil-icon name="spark" size="lg"></sil-icon>
          <sil-icon name="folder" tile></sil-icon>
          <sil-button variant="primary" size="sm"><sil-icon slot="icon" name="plus"></sil-icon>Create</sil-button>
          <sil-button size="sm" icon aria-label="${theme} settings"><sil-icon slot="icon" name="settings"></sil-icon></sil-button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;">
          ${['search', 'check', 'close', 'chevron-down', 'mail', 'lock', 'calendar', 'clock', 'upload', 'edit', 'copy', 'trash'].map((n) => `
            <div style="display:flex;flex-direction:column;align-items:center;gap:5px;padding:10px 4px;border:1px solid var(--sil-line);border-radius:8px 3px 8px 3px;background:var(--sil-surface);">
              <sil-icon name="${n}"></sil-icon>
              <span style="font:9px ui-monospace,monospace;color:var(--sil-muted);">${n}</span>
            </div>
          `).join('')}
        </div>
      </section>

      <div class="new-family" id="${theme}-ai-family">
        <small>SUPPORT CHAT &amp; AI WORKSPACE</small>
        <h3>Human support. Calm intelligence.</h3>
        <p>Use <code>&lt;sil-chat&gt;</code> for customer support / live-chat widgets (inline or floating launcher, presence, receipts, quick replies, intake form, CSAT rating) — and <code>&lt;sil-conversation&gt;</code> with <code>&lt;sil-prompt-input&gt;</code> for full AI LLM workflows.</p>
      </div>

      <section class="spec ai-spec" id="${theme}-ai-chat" data-component="chat">
        ${specHeader(numPrefix(42), 'Support Chat', 'sil-chat')}
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:12px;">
          <sil-button size="sm" variant="secondary" id="${theme}-chat-typing-btn">Toggle typing</sil-button>
          <sil-button size="sm" variant="secondary" id="${theme}-chat-intake-btn">Toggle intake form</sil-button>
          <sil-button size="sm" variant="secondary" id="${theme}-chat-rate-btn">Show CSAT rating</sil-button>
          <sil-tooltip placement="top" text="Preview floating widget launcher">
            <sil-button size="sm" variant="primary" icon id="${theme}-chat-launcher-btn" aria-label="Preview floating support chat widget">
              <sil-icon slot="icon" name="message-circle" size="15"></sil-icon>
            </sil-button>
          </sil-tooltip>
        </div>
        <sil-chat
          id="${theme}-chat"
          title="Silica Support"
          agent-name="Maya"
          presence="online"
          subtitle="Online · Replies in ~2 min"
          footer="Powered by Silica Support"
        ></sil-chat>
      </section>

      <section class="spec ai-spec" id="${theme}-ai-workspace" data-component="ai-workspace">
        ${specHeader(numPrefix(43), 'AI Conversation', 'sil-conversation / sil-message / sil-reasoning / sil-tool-call / sil-prompt-input')}
        <sil-conversation
          id="${theme}-ai-conv"
          session-title="New Thread"
          session-subtitle="Ask Silica to inspect tokens, trace runs, and contrast."
          show-reset
          empty-title="What should we inspect?"
          empty-description="Ask a question to stream reasoning steps, command traces, and structured guidance."
        >
          <sil-prompt-input
            slot="composer"
            id="${theme}-ai-prompt"
            model="Silica Pro"
            show-reasoning
            reasoning-effort="medium"
            show-web-search
            show-deep-research
            show-voice
            show-enhance
            show-settings
            show-tokens
            context-limit="128000"
            placeholder="Ask about tokens, type / for commands, paste code, or drop files…"
          ></sil-prompt-input>
        </sil-conversation>
      </section>

      <div class="new-family" id="${theme}-nav-family">
        <small>NAVIGATION · STUDY 13</small>
        <h3>Wayfinding without clutter.</h3>
        <p>Architectural navigation headers pairing quiet borderless triggers with hairline-split raised-contour popovers.</p>
      </div>

      <section class="spec nav-spec" id="${theme}-navigation-menu" data-component="navigation-menu" style="position:relative;z-index:4;">
        ${specHeader(numPrefix(44), 'Navigation Menu', 'sil-navigation-menu / sil-navigation-item / sil-navigation-link')}
        <sil-navigation-menu id="${theme}-nav-menu" brand="silica" brand-href="#${theme}-foundation" label="${theme} primary navigation" active="Overview">
          <sil-navigation-item label="Overview" value="Overview" layout="featured">
            <sil-navigation-link
              featured
              icon="spark"
              title="Silica UI"
              description="Token-driven web components with matte surfaces, hairline splits, and raised overlays."
              href="#${theme}-new-family"
              value="Overview"
            ></sil-navigation-link>
            <sil-navigation-link
              title="Introduction"
              description="Re-usable primitives built on standard Custom Elements."
              href="#${theme}-new-family"
            ></sil-navigation-link>
            <sil-navigation-link
              title="Theme Tones"
              description="Chalk, Atelier, Graphite, and Nocturne palettes."
              href="#${theme}-foundation"
            ></sil-navigation-link>
            <sil-navigation-link
              title="Tokens &amp; Scale"
              description="36 / 44 / 52 px sizing and asymmetric 1 px shapes."
              href="#${theme}-foundation"
            ></sil-navigation-link>
          </sil-navigation-item>
          <sil-navigation-item label="Components" value="Components" layout="grid">
            <sil-navigation-link
              title="Inline Alert"
              description="Single-line status notices with bottom semantic accent."
              href="#${theme}-new-family"
            ></sil-navigation-link>
            <sil-navigation-link
              title="AI Conversation"
              description="Streaming reasoning, trace output, and paste cards."
              href="#${theme}-ai-workspace"
            ></sil-navigation-link>
            <sil-navigation-link
              title="Support Chat"
              description="Customer support widget with launcher, presence, and CSAT."
              href="#${theme}-ai-chat"
            ></sil-navigation-link>
            <sil-navigation-link
              title="Composable Controls"
              description="Combobox, OTP, Tag Input, Slider, and Command."
              href="#${theme}-input-family"
            ></sil-navigation-link>
          </sil-navigation-item>
          <sil-navigation-item label="Guides" value="Guides" layout="list">
            <sil-navigation-link
              icon="shield"
              title="Keyboard &amp; ARIA"
              description="Roving arrow keys, Escape close, and WCAG AA contrast."
              badge="AA"
              href="#${theme}-foundation"
            ></sil-navigation-link>
            <sil-navigation-link
              icon="terminal"
              title="Framework Adapters"
              description="Ready-to-use wrappers for React, Vue, and Angular."
              badge="3 libs"
              href="#${theme}-foundation"
            ></sil-navigation-link>
            <sil-navigation-link
              icon="spark"
              title="Icon Registry"
              description="Normalized 16x16 stroke glyphs with custom resolver."
              badge="50+"
              href="#${theme}-input-family"
            ></sil-navigation-link>
          </sil-navigation-item>
          <sil-navigation-item label="Tokens" value="Tokens" href="#${theme}-foundation"></sil-navigation-item>
          <sil-button slot="actions" size="sm" variant="secondary" data-status-msg="Navigation CTA clicked.">Docs</sil-button>
        </sil-navigation-menu>
      </section>

      <section class="spec" id="${theme}-foundation" data-component="foundation">
        ${specHeader(numPrefix(45), 'Shared roles', 'foundation / v01')}
        <div class="token-grid">
          <div class="token"><span class="swatch" style="background:var(--sil-canvas)"></span>Canvas</div>
          <div class="token"><span class="swatch" style="background:var(--sil-surface)"></span>Surface</div>
          <div class="token"><span class="swatch" style="background:var(--sil-raised)"></span>Raised</div>
          <div class="token"><span class="swatch" style="background:var(--sil-line)"></span>Border</div>
          <div class="token"><span class="swatch" style="background:var(--sil-text)"></span>Text</div>
          <div class="token"><span class="swatch" style="background:var(--sil-muted)"></span>Muted</div>
          <div class="token"><span class="swatch" style="background:var(--sil-accent)"></span>Accent</div>
          <div class="token"><span class="swatch" style="background:var(--sil-focus)"></span>Focus</div>
          <div class="token"><span class="swatch" style="background:var(--success)"></span>Success</div>
          <div class="token"><span class="swatch" style="background:var(--warning)"></span>Warning</div>
          <div class="token"><span class="swatch" style="background:var(--danger)"></span>Danger</div>
          <div class="token"><span class="swatch" style="background:var(--sil-edge-solid)"></span>Edge</div>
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
columns.innerHTML = buildPanel('light') + buildPanel('atelier') + buildPanel('dark') + buildPanel('nocturne');

const root = document.getElementById('root');

const toneButtons = document.querySelectorAll('.tone-toggle [data-tone]');

function setTone(tone) {
  const nextTone = tone === 'dark' ? 'dark' : 'light';
  root.dataset.tone = nextTone;
  toneButtons.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.tone === nextTone));
  });
  document.querySelectorAll('[data-tone-group]').forEach((btn) => {
    btn.hidden = btn.dataset.toneGroup !== nextTone;
  });
  columns.className = 'board-columns';
  document.querySelectorAll('[data-view]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.view === 'compare' || btn.dataset.view === 'both'));
  });
}

setTone(root.dataset.tone || 'light');

// Top-right tone toggle (Light: Chalk + Atelier | Dark: Graphite + Nocturne)
toneButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    setTone(btn.dataset.tone);
  });
});

// Toolbar actions
document.querySelectorAll('[data-view]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const view = btn.dataset.view;
    if (view === 'dark' || view === 'nocturne') {
      if (root.dataset.tone !== 'dark') setTone('dark');
    } else if (view === 'light' || view === 'atelier') {
      if (root.dataset.tone !== 'light') setTone('light');
    }
    const isCompare = view === 'compare' || view === 'both';
    columns.className = 'board-columns' + (isCompare ? '' : ` only-${view}`);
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

document.querySelectorAll('[data-jump]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const prefix =
      columns.classList.contains('only-atelier') ? 'atelier' :
        columns.classList.contains('only-dark') ? 'dark' :
          columns.classList.contains('only-nocturne') ? 'nocturne' :
            columns.classList.contains('only-light') ? 'light' :
              root.dataset.tone === 'dark' ? 'dark' : 'light';
    const map = {
      data: `${prefix}-new-family`,
      utility: `${prefix}-utility-family`,
      visual: `${prefix}-visual-family`,
      composable: `${prefix}-input-family`,
      ai: `${prefix}-ai-family`,
      nav: `${prefix}-nav-family`,
    };
    const targetId = map[btn.dataset.jump] || `${prefix}-new-family`;
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'instant', block: 'start' });
  });
});

customElements.whenDefined('sil-table').then(() => {
  for (const theme of ['light', 'atelier', 'dark', 'nocturne']) {
    const billing = document.getElementById(`${theme}-billing-table`);
    if (billing) {
      billing.columns = [
        { key: 'item', label: 'Item' },
        { key: 'qty', label: 'Quantity', numeric: true, width: '96px' },
        { key: 'amount', label: 'Amount', numeric: true, width: '104px' },
      ];
      billing.rows = [
        { item: 'Team seats', qty: '8', amount: '₹4,800' },
        { item: 'Storage', qty: '100 GB', amount: '₹600' },
        { item: 'Guest access', qty: '3', amount: 'Included' },
      ];
      billing.footer = [
        { text: 'Monthly total', colspan: 2, isHeader: true },
        { text: '₹5,400', numeric: true },
      ];
    }

    const members = document.getElementById(`${theme}-members-table`);
    if (members) {
      members.columns = [
        { key: 'name', label: 'Name' },
        { key: 'role', label: 'Role', width: '92px', sortable: false },
        { key: 'status', label: 'Status', width: '112px', sortable: false },
        { key: 'projects', label: 'Projects', width: '84px', numeric: true, sortable: false },
      ];
      members.rows = [
        ['Alex Morgan', 'Owner', { badge: 'Active', tone: 'success' }, 12],
        ['Casey Chen', 'Editor', { badge: 'Active', tone: 'success' }, 8],
        ['Drew Patel', 'Viewer', { badge: 'Invited', tone: 'warning' }, 0],
        ['Jamie Park', 'Editor', { badge: 'Active', tone: 'success' }, 6],
        ['Jordan Lee', 'Admin', { badge: 'Active', tone: 'success' }, 9],
        ['Morgan Reed', 'Viewer', { badge: 'Invited', tone: 'warning' }, 0],
        ['Sam Rivera', 'Editor', { badge: 'Active', tone: 'success' }, 4],
        ['Taylor Kim', 'Viewer', { badge: 'Active', tone: 'success' }, 2],
      ].map(([name, role, status, projects], id) => ({ id, name, role, status, projects }));
    }
  }
});

// Populate Study 09 & 10 data-driven specimens (charts, activity grid, header nav, combobox)
for (const theme of ['light', 'atelier', 'dark', 'nocturne']) {
  const line = document.getElementById(`${theme}-line-chart`);
  if (line) {
    line.series = {
      week: {
        label: 'Week',
        caption: 'This week · Monday to Sunday',
        values: [12, 18, 15, 27, 22, 32, 38],
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        max: 40,
      },
      month: {
        label: 'Month',
        caption: 'This month · four weekly totals',
        values: [64, 88, 106, 124],
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
        max: 160,
      },
    };
  }

  const bar = document.getElementById(`${theme}-bar-chart`);
  if (bar) {
    bar.items = [
      { label: 'Design', value: 84 },
      { label: 'Engineering', value: 68 },
      { label: 'Research', value: 51 },
      { label: 'Operations', value: 36 },
    ];
  }

  const ring = document.getElementById(`${theme}-ring-chart`);
  if (ring) {
    ring.segments = [
      { label: 'Projects', valueText: '54 GB', percent: 54, color: 'var(--sil-chart-1)' },
      { label: 'Assets', valueText: '28 GB', percent: 28, color: 'var(--sil-chart-2)' },
      { label: 'Available', valueText: '18 GB', percent: 0, isRemainder: true, color: 'var(--sil-line)' },
    ];
  }

  const activity = document.getElementById(`${theme}-activity-grid`);
  if (activity) {
    activity.values = [0, 3, 7, 2, 0, 8, 4, 6, 1, 0, 9, 5, 2, 7, 4, 0, 3, 8, 6, 2, 9, 4, 1, 0, 5, 8, 3, 6];
  }

  const header = document.getElementById(`${theme}-header`);
  if (header) {
    header.items = ['Overview', 'Projects', 'Members'];
  }

  const combobox = document.getElementById(`${theme}-combobox`);
  if (combobox) {
    combobox.options = ['Alex Morgan', 'Casey Chen', 'Drew Patel', 'Jamie Park', 'Sam Rivera'];
  }
}

// Per-board wiring once components upgrade
customElements.whenDefined('sil-input').then(() => {
  document.querySelectorAll('sil-input[data-validate-init]').forEach((input) => {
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
      const modal = e.target.closest('sil-dialog');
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
        toast = document.createElement('sil-toast');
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
  stepper?.addEventListener('sil-step-change', syncStepper);

  // Skeleton layout & reveal controls
  const skel = document.getElementById(`${theme}-skeleton`);
  panel.querySelectorAll(`[data-skel-layout^="${theme}:"]`).forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!skel) return;
      skel.variant = btn.dataset.skelLayout.split(':')[1];
      skel.revealed = false;
      const revBtn = panel.querySelector(`[data-skel-reveal="${theme}"]`);
      if (revBtn) revBtn.textContent = 'Reveal content';
    });
  });
  panel.querySelector(`[data-skel-reveal="${theme}"]`)?.addEventListener('click', (e) => {
    if (!skel) return;
    skel.revealed = !skel.revealed;
    e.currentTarget.textContent = skel.revealed ? 'Show skeleton' : 'Reveal content';
  });

  // Progress demo controls
  const prog = document.getElementById(`${theme}-progress`);
  let progTimer = null;
  panel.querySelector(`[data-progress-run="${theme}"]`)?.addEventListener('click', () => {
    if (!prog) return;
    clearInterval(progTimer);
    let val = 0;
    prog.value = 0;
    progTimer = setInterval(() => {
      val = Math.min(100, val + 10);
      prog.value = val;
      if (val >= 100) clearInterval(progTimer);
    }, 150);
  });
  panel.querySelector(`[data-progress-reset="${theme}"]`)?.addEventListener('click', () => {
    clearInterval(progTimer);
    if (prog) prog.value = 0;
  });

  // Drawer / Sheet controls
  const drawer = document.getElementById(`${theme}-drawer`);
  panel.querySelector(`[data-open-drawer="${theme}"]`)?.addEventListener('click', (e) => {
    drawer?.show?.(e.currentTarget);
  });
  panel.querySelector(`[data-close-drawer="${theme}"]`)?.addEventListener('click', () => {
    drawer?.close?.('cancel');
  });
  panel.querySelector(`[data-save-drawer="${theme}"]`)?.addEventListener('click', () => {
    drawer?.close?.('save');
    if (statusEl) statusEl.textContent = 'Drawer preferences saved.';
  });

  // Website Support Chat (<sil-chat>) wiring
  const chatEl = document.getElementById(`${theme}-chat`);
  if (chatEl) {
    chatEl.messages = [
      {
        id: 's-agent-1',
        sender: 'agent',
        author: 'Maya',
        date: 'Today',
        timestamp: '10:14 AM',
        text: 'Hi! Welcome to Silica Support. How can I help you today?',
      },
      {
        id: 's-user-1',
        sender: 'user',
        timestamp: '10:15 AM',
        status: 'read',
        text: 'How do I set a global dark theme for my whole app?',
      },
      {
        id: 's-agent-2',
        sender: 'agent',
        author: 'Maya',
        timestamp: '10:15 AM',
        text: 'Just set data-theme="dark" on <html> or call setTheme("dark") / toggleTheme() from silica-ui. Every component inherits it automatically!',
      },
    ];
    chatEl.quickReplies = [
      { label: 'Pricing & licenses', value: 'Can you share pricing details?' },
      { label: 'Track my order', value: 'I would like to track my order.' },
      { label: 'Talk to a human', value: 'Please connect me with an agent.' },
    ];
    chatEl.addEventListener('sil-chat-send', (e) => {
      const value = e.detail?.value || '';
      chatEl.setTyping(true, 'Maya is typing…');
      setTimeout(() => {
        chatEl.setTyping(false);
        chatEl.appendMessage({
          sender: 'agent',
          author: 'Maya',
          timestamp: 'Just now',
          text: `Thanks for reaching out about "${value}". Our team has received your message!`,
        });
      }, 320);
    });
    document.getElementById(`${theme}-chat-typing-btn`)?.addEventListener('click', () => {
      chatEl.setTyping(!chatEl.typing, 'Maya is typing…');
    });
    document.getElementById(`${theme}-chat-intake-btn`)?.addEventListener('click', () => {
      chatEl.view = chatEl.view === 'intake' ? 'chat' : 'intake';
    });
    document.getElementById(`${theme}-chat-rate-btn`)?.addEventListener('click', () => {
      chatEl.showRating = !chatEl.showRating;
    });
    document.getElementById(`${theme}-chat-launcher-btn`)?.addEventListener('click', () => {
      if (chatEl.mode === 'widget') {
        chatEl.mode = 'inline';
        chatEl.removeAttribute('open');
      } else {
        chatEl.mode = 'widget';
        chatEl.unread = 2;
        chatEl.show();
      }
    });
  }

  // Study 12: Wave 1 AI Components wiring (declarative messages parts pipeline)
  const aiConv = document.getElementById(`${theme}-ai-conv`);
  const aiPrompt = document.getElementById(`${theme}-ai-prompt`);

  if (aiConv) {
    aiConv.suggestions = [
      { label: 'Summarize tokens', prompt: 'Summarize all Chalk and Nocturne semantic tokens.' },
      { label: 'Check AA contrast', prompt: 'Verify accent button contrast across all four themes.' },
    ];
  }
  if (aiPrompt && aiConv) {
    aiPrompt.models = [
      { value: 'Silica Pro', label: 'Silica Pro', badge: '200k', description: 'Balanced reasoning & coding' },
      { value: 'Silica Fast', label: 'Silica Fast', badge: 'Fast', description: 'Low-latency everyday tasks' },
      { value: 'Reasoning', label: 'Reasoning', badge: 'o-series', description: 'Extended multi-step thinking' },
    ];
    aiPrompt.modes = ['Chat', 'Research', 'Code'];
    aiPrompt.mode = 'Chat';
    aiPrompt.commands = [
      { name: 'audit', description: 'Audit WCAG contrast across themes', template: 'Audit contrast ratios across all four Silica themes.' },
      { name: 'summarize', description: 'Summarize attached files or notes', template: 'Summarize the key points from the attached context.' },
      { name: 'refactor', description: 'Suggest clean architecture refactors', template: 'Review and propose minimal refactors for: ' },
      { name: 'tests', description: 'Generate Playwright regression tests', template: 'Write focused Playwright assertions for: ' },
    ];
    const themeLabels = {
      light: 'Chalk',
      atelier: 'Atelier',
      dark: 'Graphite',
      nocturne: 'Nocturne',
    };
    const palette = themeLabels[theme] || theme;
    const createInitialMessages = () => ([
      {
        id: 'init-user',
        role: 'user',
        parts: [{ type: 'text', text: 'Audit token contrast and show focus CSS across Atelier and Nocturne.' }],
      },
      {
        id: 'init-assistant',
        role: 'assistant',
        parts: [
          {
            type: 'reasoning',
            state: 'done',
            duration: '2',
            steps: [
              { title: 'Compare surface vs text ratios', detail: 'Measured Chalk, Atelier, Graphite, and Nocturne palettes.' },
              { title: 'Check interactive accent pairs', detail: 'Verified primary buttons and inline links exceed 4.5:1.' },
            ],
          },
          {
            type: 'tool',
            name: 'inspect_contrast',
            title: 'Ran inspect_contrast --themes atelier nocturne',
            status: 'completed',
            duration: '0.4s',
            output: '✓ 24 semantic token pairs verified >= 4.5:1 (WCAG AA)\n✓ Bottom --sil-focus hairline legible across all four palettes',
          },
          {
            type: 'text',
            text: 'All surface and text pairings meet **WCAG AA** across Chalk, Atelier, Graphite, and Nocturne.\n\n**Verified focus rule**\n\n```css\n.composer:focus-within {\n  border-bottom-color: var(--sil-focus);\n  box-shadow: inset 0 -2px 0 0 var(--sil-focus);\n}\n```\n\n- `--sil-text` over matte `--sil-canvas` and `--sil-surface`\n- `--sil-on-accent` inside primary actions and status badges',
          },
          {
            type: 'sources',
            items: [
              { title: 'Silica Token Scale', url: '#light-new-family' },
              { title: 'WCAG 2.1 AA Matrix', url: '#light-ai-family' },
            ],
          },
        ],
      },
    ]);

    let thread = createInitialMessages();
    aiConv.messages = thread;

    const buildAiPipeline = (query, model, attachments = []) => {
      const q = (query || '').toLowerCase();
      const activeModel = model || 'Silica Pro';
      const hasContext = attachments.length > 0;
      const contextLabel = attachments.map((a) => a.name || 'attachment').join(', ');
      const steps = [
        {
          title: 'Parse prompt & active palette',
          detail: hasContext
            ? `Reading “${query}” + ${attachments.length} attached item(s) (${contextLabel}) under ${palette} (${activeModel}).`
            : `Analyzing “${query}” under ${palette} semantic tokens (${activeModel}).`,
        },
        {
          title: 'Inspect surface & contrast ratios',
          detail: 'Evaluating --sil-canvas, --sil-surface, --sil-text, and --sil-accent pairs.',
        },
        {
          title: 'Synthesize grounded response',
          detail: 'Formatting token summary and verification guidance.',
        },
      ];
      let cmd = `inspect_tokens --theme ${theme}`;
      let stdout = `Palette: ${palette}\nChecks: 16 AA contrast pairs passed\nFocus indicator: 2px bottom --sil-focus hairline`;
      let reply = hasContext
        ? `Reviewed pasted/attached context under **${palette}** (${activeModel}).\n\n\`\`\`css\n.${palette.toLowerCase()}-surface {\n  background: var(--sil-surface);\n  border-color: var(--sil-line);\n}\n\`\`\`\n\n- Verified token structure against \`--sil-canvas\` and \`--sil-surface\`\n- Confirmed clean contrast across \`--sil-text\` and \`--sil-accent\``
        : `Under **${palette}**, semantic contrast stays above **4.5:1** across rest and focused states.\n\n\`\`\`html\n<sil-button variant="primary">Apply ${palette}</sil-button>\n\`\`\`\n\n- \`--sil-canvas\` & \`--sil-surface\` maintain clear surface separation\n- \`--sil-focus\` bottom hairline highlights active fields cleanly`;

      if (q.includes('contrast') || q.includes('wcag') || q.includes('accent') || q.includes('aa')) {
        cmd = `verify_contrast --palette ${theme} --target accent`;
        stdout = `${palette} contrast report\n  --sil-accent / --sil-on-accent : PASS (AA)\n  --sil-text   / --sil-surface   : PASS (AAA)\n  --sil-muted  / --sil-canvas    : PASS (AA)`;
        reply = `**${palette} contrast verified:**\n\n\`\`\`css\n.primary-action {\n  background: var(--sil-accent);\n  color: var(--sil-on-accent);\n}\n\`\`\`\n\n- Primary controls pair \`--sil-accent\` and \`--sil-on-accent\` cleanly above WCAG AA.\n- Muted labels (\`--sil-muted\`) retain clear legibility on matte \`--sil-surface\` containers.`;
      } else if (q.includes('token') || q.includes('summarize') || q.includes('theme')) {
        cmd = `list_tokens --palette ${theme}`;
        stdout = `Surface tokens: --sil-canvas, --sil-surface, --sil-raised\nBorder tokens : --sil-line, --sil-overlay-edge\nAction tokens : --sil-accent, --sil-focus`;
        reply = `**${palette} token layers:**\n\n\`\`\`json\n{\n  "surface": "--sil-surface",\n  "accent": "--sil-accent",\n  "focus": "--sil-focus"\n}\n\`\`\`\n\n- Base & container surfaces: \`--sil-canvas\`, \`--sil-surface\`, \`--sil-raised\`\n- Stepped focus & actions: \`--sil-accent\` and \`--sil-focus\``;
      }
      return { steps, cmd, stdout, reply };
    };

    let activeTimers = [];
    const clearPipeline = () => {
      activeTimers.forEach((id) => { clearTimeout(id); clearInterval(id); });
      activeTimers = [];
    };

    const submitAiPrompt = (text, model, attachments = []) => {
      clearPipeline();
      const { steps, cmd, stdout, reply } = buildAiPipeline(text, model, attachments);
      const userId = `u-${Date.now()}`;
      const botId = `a-${Date.now()}`;

      thread = [
        ...thread,
        { id: userId, role: 'user', attachments, parts: [{ type: 'text', text }] },
        {
          id: botId,
          role: 'assistant',
          streaming: true,
          parts: [
            { type: 'reasoning', streaming: true, steps: [steps[0]] },
          ],
        },
      ];
      aiConv.messages = thread;
      aiPrompt.status = 'streaming';
      aiPrompt.clear();

      const updateAssistant = (patch) => {
        thread = thread.map((m) => (m.id === botId ? { ...m, ...patch } : m));
        aiConv.messages = thread;
      };

      activeTimers.push(setTimeout(() => {
        updateAssistant({
          parts: [{ type: 'reasoning', streaming: true, steps: steps.slice(0, 2) }],
        });
      }, 170));

      activeTimers.push(setTimeout(() => {
        updateAssistant({
          parts: [
            { type: 'reasoning', streaming: true, steps },
            { type: 'tool', name: 'inspect_tokens', title: `Running ${cmd}`, status: 'running' },
          ],
        });
      }, 340));

      activeTimers.push(setTimeout(() => {
        const words = reply.split(' ');
        let idx = 0;
        updateAssistant({
          parts: [
            { type: 'reasoning', streaming: false, duration: '1', steps },
            { type: 'tool', name: 'inspect_tokens', title: `Ran ${cmd}`, status: 'completed', duration: '0.2s', output: stdout },
            { type: 'text', text: '' },
          ],
        });
        const streamTimer = setInterval(() => {
          idx = Math.min(words.length, idx + 4);
          const partial = words.slice(0, idx).join(' ');
          const done = idx >= words.length;
          updateAssistant({
            streaming: !done,
            parts: [
              { type: 'reasoning', streaming: false, duration: '1', steps },
              { type: 'tool', name: 'inspect_tokens', title: `Ran ${cmd}`, status: 'completed', duration: '0.2s', output: stdout },
              { type: 'text', text: partial },
            ],
          });
          if (done) {
            clearInterval(streamTimer);
            aiPrompt.status = 'idle';
          }
        }, 35);
        activeTimers.push(streamTimer);
      }, 540));
    };

    aiPrompt.addEventListener('sil-prompt-submit', (e) => {
      submitAiPrompt(e.detail.value, e.detail.model, e.detail.attachments);
    });
    aiPrompt.addEventListener('sil-prompt-stop', () => {
      clearPipeline();
      thread = thread.map((m) => (m.streaming ? { ...m, streaming: false } : m));
      aiConv.messages = thread;
      aiPrompt.status = 'idle';
    });
    aiConv.addEventListener('sil-conversation-reset', () => {
      clearPipeline();
      thread = createInitialMessages();
      aiConv.messages = thread;
      aiPrompt.status = 'idle';
      if (statusEl) statusEl.textContent = 'Conversation reset.';
    });
    aiConv.addEventListener('sil-suggestion-select', (e) => {
      submitAiPrompt(e.detail.prompt, aiPrompt.model);
    });
    aiConv.addEventListener('sil-message-action', (e) => {
      if (e.detail?.action === 'regenerate') {
        const users = thread.filter((m) => (m.role || m.from) === 'user');
        const last = users[users.length - 1];
        const lastText = last?.parts?.[0]?.text;
        if (lastText) submitAiPrompt(lastText, aiPrompt.model, last.attachments || []);
      } else if (e.detail?.action === 'edit') {
        aiPrompt.value = e.detail.content || '';
        if (Array.isArray(e.detail.attachments) && e.detail.attachments.length) {
          aiPrompt.attachments = e.detail.attachments;
        }
        aiPrompt.focus();
      }
    });
  }

  // Study 13: Navigation Menu live status feedback
  const navMenu = document.getElementById(`${theme}-nav-menu`);
  navMenu?.addEventListener('sil-navigation-select', (e) => {
    if (statusEl) {
      statusEl.textContent = `Navigated to ${e.detail?.title || e.detail?.value || 'item'}.`;
    }
  });

});

customElements.whenDefined('sil-menu').then(() => {
  const menuItems = [
    { type: 'label', label: 'Workspace' },
    { value: 'edit', label: 'Edit project', icon: 'edit', shortcut: 'E' },
    { value: 'duplicate', label: 'Duplicate', icon: 'copy', shortcut: '⌘D' },
    {
      value: 'export',
      label: 'Export as',
      icon: 'download',
      children: [
        { value: 'export-pdf', label: 'PDF report', icon: 'file-text' },
        { value: 'export-json', label: 'JSON bundle', icon: 'terminal' },
        {
          value: 'export-cloud',
          label: 'Cloud target',
          icon: 'globe',
          children: [
            { value: 's3', label: 'S3 bucket' },
            { value: 'gcs', label: 'Cloud Storage' },
          ],
        },
      ],
    },
    { type: 'separator' },
    { type: 'checkbox', value: 'pin', label: 'Pin to sidebar', checked: true },
    { type: 'separator' },
    { value: 'delete', label: 'Delete project', icon: 'trash', danger: true },
  ];
  const treeItems = [
    {
      value: 'src',
      label: 'src',
      expanded: true,
      children: [
        {
          value: 'primitives',
          label: 'primitives',
          expanded: true,
          children: [
            { value: 'ui-button', label: 'ui-button.js', icon: 'file-text' },
            { value: 'ui-theme-switch', label: 'ui-theme-switch.js', icon: 'file-text' },
          ],
        },
        {
          value: 'patterns',
          label: 'patterns',
          children: [
            { value: 'ui-table', label: 'ui-table.js', icon: 'file-text' },
            { value: 'ui-menu', label: 'ui-menu.js', icon: 'file-text' },
          ],
        },
      ],
    },
    { value: 'package', label: 'package.json', icon: 'settings', badge: '1.1.1' },
  ];
  for (const theme of ['light', 'atelier', 'dark', 'nocturne']) {
    const optMenu = document.getElementById(`${theme}-opt-menu`);
    if (optMenu) optMenu.items = menuItems.map((x) => ({ ...x }));
    const treeMenu = document.getElementById(`${theme}-tree-menu`);
    if (treeMenu) treeMenu.items = treeItems;
  }
});

customElements.whenDefined('sil-timeline').then(() => {
  const timelineItems = [
    { title: 'Security hardening complete', description: 'Removed unsafe HTML interpolation across all components.', time: '10:15 AM', status: 'success', icon: 'check', meta: 'Phase 1' },
    { title: 'Zero runtime dependencies', description: 'Replaced GSAP with minimal pure CSS transitions.', time: '11:40 AM', status: 'accent', icon: 'spark' },
    { title: 'Release tarball verified', description: 'publint, strict TS consumer fixtures, and 50+ Playwright checks passed.', time: 'Now', status: 'default' },
  ];
  for (const theme of ['light', 'atelier', 'dark', 'nocturne']) {
    const tl = document.getElementById(`${theme}-timeline`);
    if (tl) tl.items = timelineItems;
  }
});
