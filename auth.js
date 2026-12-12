(() => {
  const accounts = {
    connor: { name: 'Connor', password: 'Witness' },
    nova: { name: 'Nova', password: 'Sundering' },
    playtest: { name: 'Playtest', password: 'playtest' },
  };
  const sessionKey = 'museum-active-user';
  const authStyles = `
    .auth-gate {
      position: fixed;
      inset: 0;
      z-index: 100;
      display: grid;
      place-items: center;
      padding: 24px;
      background: #020604;
      color: #b9d4b3;
      font-family: Consolas, "Courier New", monospace;
    }
    .auth-gate::before {
      content: "";
      position: absolute;
      inset: 0;
      pointer-events: none;
      opacity: 0.28;
      background: repeating-linear-gradient(0deg, rgba(126, 255, 147, 0.08) 0, rgba(126, 255, 147, 0.08) 1px, transparent 1px, transparent 5px);
    }
    .auth-panel {
      position: relative;
      width: min(100%, 430px);
      padding: 30px;
      border: 1px solid rgba(126, 255, 147, 0.4);
      background: rgba(5, 16, 10, 0.96);
      box-shadow: 0 0 38px rgba(46, 255, 105, 0.12), inset 0 0 0 1px rgba(126, 255, 147, 0.06);
    }
    .auth-kicker {
      margin-bottom: 12px;
      color: #7eff93;
      font-size: 0.72rem;
      letter-spacing: 0.22em;
      text-transform: uppercase;
    }
    .auth-panel h1 {
      margin: 0 0 8px;
      color: #e2f5df;
      font-size: 1.7rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    .auth-panel p {
      margin: 0 0 24px;
      color: #829887;
      font-size: 0.83rem;
      line-height: 1.6;
    }
    .auth-panel label {
      display: block;
      margin: 14px 0 6px;
      color: #7eff93;
      font-size: 0.75rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }
    .auth-panel input {
      width: 100%;
      border: 1px solid rgba(126, 255, 147, 0.32);
      padding: 11px 12px;
      outline: none;
      background: rgba(0, 0, 0, 0.34);
      color: #e2f5df;
      font: inherit;
    }
    .auth-panel input:focus { border-color: #7eff93; box-shadow: 0 0 0 2px rgba(126, 255, 147, 0.12); }
    .auth-panel button {
      width: 100%;
      margin-top: 20px;
      border: 1px solid rgba(126, 255, 147, 0.42);
      padding: 11px;
      background: rgba(126, 255, 147, 0.12);
      color: #e2f5df;
      cursor: pointer;
      font: inherit;
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }
    .auth-panel button:hover { background: rgba(126, 255, 147, 0.22); }
    .auth-error { min-height: 1.2em; margin-top: 12px !important; color: #df8f76 !important; }
    .auth-status {
      position: fixed;
      top: 14px;
      right: 14px;
      z-index: 90;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 7px 10px;
      border: 1px solid rgba(126, 255, 147, 0.28);
      background: rgba(2, 8, 5, 0.88);
      color: #7eff93;
      font: 0.72rem Consolas, "Courier New", monospace;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }
    .auth-status button {
      border: 0;
      border-left: 1px solid rgba(126, 255, 147, 0.28);
      padding: 0 0 0 10px;
      background: none;
      color: #df8f76;
      cursor: pointer;
      font: inherit;
    }
  `;

  const style = document.createElement('style');
  style.textContent = authStyles;
  document.head.appendChild(style);

  const responsiveStyles = document.createElement('style');
  responsiveStyles.textContent = `
    img, svg, video, canvas { max-width: 100%; }
    img { height: auto; }
    @media (max-width: 600px) {
      input, select, textarea { font-size: 16px !important; }
      .back-link {
        display: inline-flex;
        align-items: center;
        min-height: 44px;
      }
      .image-lightbox { padding: 8px; }
      .image-lightbox img {
        max-width: 100%;
        max-height: 82vh;
        max-height: 82dvh;
      }
    }
  `;

  window.museumAuth = {
    getUser() {
      return sessionStorage.getItem(sessionKey);
    },
    progressKey(name) {
      const user = this.getUser() || 'guest';
      return `${name}-${user}`;
    },
    getProgress(name, fallback = null) {
      return sessionStorage.getItem(this.progressKey(name)) ?? fallback;
    },
    setProgress(name, value) {
      sessionStorage.setItem(this.progressKey(name), value);
    },
    logout() {
      const userSuffix = `-${this.getUser()}`;
      Object.keys(sessionStorage)
        .filter(key => key.endsWith(userSuffix))
        .forEach(key => sessionStorage.removeItem(key));
      sessionStorage.removeItem(sessionKey);
      window.location.reload();
    },
  };

  function showLogin() {
    const activeUser = museumAuth.getUser();
    if (activeUser && accounts[activeUser]) {
      showStatus();
      return;
    }
    if (activeUser) sessionStorage.removeItem(sessionKey);

    const gate = document.createElement('div');
    gate.className = 'auth-gate';
    gate.innerHTML = `
      <form class="auth-panel">
        <div class="auth-kicker">Museum Terminal // Identity Required</div>
        <h1>Archive Access</h1>
        <p>Present an authorized witness before the recovered records can be viewed.</p>
        <label for="auth-username">Username</label>
        <input id="auth-username" name="username" autocomplete="username" required />
        <label for="auth-password">Password</label>
        <input id="auth-password" name="password" type="password" autocomplete="current-password" required />
        <button type="submit">Enter Archive</button>
        <p class="auth-error" aria-live="polite"></p>
      </form>
    `;
    document.body.appendChild(gate);
    const form = gate.querySelector('form');
    const error = gate.querySelector('.auth-error');
    form.addEventListener('submit', event => {
      event.preventDefault();
      const username = form.username.value.trim().toLowerCase();
      const password = form.password.value.trim().toLowerCase();
      const account = accounts[username];
      if (!account || password !== account.password.toLowerCase()) {
        error.textContent = '[error] Identity not recognized.';
        return;
      }
      sessionStorage.setItem(sessionKey, username);
      gate.remove();
      showStatus();
      window.dispatchEvent(new CustomEvent('museum-login', { detail: account }));
    });
  }

  function showStatus() {
    const status = document.createElement('div');
    const account = accounts[museumAuth.getUser()];
    status.className = 'auth-status';
    status.innerHTML = `<span>Researcher: ${account.name}</span><button type="button">Logout</button>`;
    status.querySelector('button').addEventListener('click', () => museumAuth.logout());
    document.body.appendChild(status);
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.head.appendChild(responsiveStyles);
    showLogin();
  });
})();
