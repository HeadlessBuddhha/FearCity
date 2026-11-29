/**
 * header.js — Sidebar fixa esquerda recolhível, marca d'água global e modal SHA-256
 */

document.addEventListener('DOMContentLoaded', () => {
  injectWatermark();

  const headerEl = document.getElementById('site-header');
  if (headerEl) {
    headerEl.innerHTML = buildSidebarShell();
    initSidebar();
    initModal();
  }

  const footerEl = document.getElementById('site-footer');
  if (footerEl) {
    footerEl.innerHTML = buildFooter();
  }

  window.addEventListener('sessionchange', () => {
    updateAuthUI();
    window.dispatchEvent(new CustomEvent('accesschanged'));
  });
});

// ─── Marca d'água global ────────────────────────────────────────────────────

function injectWatermark() {
  if (document.getElementById('fc-watermark')) return;
  const wm = document.createElement('div');
  wm.id = 'fc-watermark';
  wm.className = 'watermark-bg';
  wm.setAttribute('aria-hidden', 'true');
  document.body.prepend(wm);
}

// ─── Templates ──────────────────────────────────────────────────────────────

function buildSidebarShell() {
  return `
    <!-- Barra superior exclusiva para mobile -->
    <div class="mobile-topbar">
      <button class="sidebar-mobile-trigger" id="mobile-menu-btn" aria-label="Abrir navegação">
        <span></span><span></span><span></span>
      </button>
      <a href="/" class="mobile-brand">FEAR CITY // 1975</a>
      <button class="mobile-key-btn" id="mobile-key-shortcut" aria-label="Autenticação">[SELO]</button>
    </div>

    <div class="sidebar-backdrop" id="sidebar-backdrop"></div>

    <!-- Navegação lateral fixa esquerda -->
    <aside class="sidebar" id="main-sidebar" aria-label="Navegação principal">
      <div class="sidebar-header">
        <a href="/" class="sidebar-brand" title="Welcome to Fear City">
          <span class="sidebar-brand-mark animate-flicker">†</span>
          <span class="sidebar-brand-text">
            <strong>FEAR CITY</strong>
            <small>NYC // 1970s</small>
          </span>
        </a>
        <button
          class="sidebar-collapse-btn"
          id="sidebar-collapse-btn"
          aria-label="Recolher ou expandir menu"
          title="Recolher menu"
        >«</button>
      </div>

      <div class="sidebar-section-label">ARQUIVOS</div>

      <nav class="sidebar-nav">
        <a href="/" class="sidebar-link" data-page="home" title="Início">
          <span class="sidebar-glyph">00</span>
          <span class="sidebar-label">Início</span>
        </a>
        <a href="/pages/chronicle.html" class="sidebar-link" data-page="chronicle" title="Enredo RPG">
          <span class="sidebar-glyph">01</span>
          <span class="sidebar-label">Enredo RPG</span>
        </a>
        <a href="/pages/history.html" class="sidebar-link" data-page="history" title="Fatos Reais">
          <span class="sidebar-glyph">02</span>
          <span class="sidebar-label">Fatos Reais</span>
        </a>
        <a href="/pages/characters.html" class="sidebar-link" data-page="characters" title="Personagens">
          <span class="sidebar-glyph">03</span>
          <span class="sidebar-label">Personagens</span>
        </a>
        <a href="/pages/media.html" class="sidebar-link" data-page="media" title="Vídeos">
          <span class="sidebar-glyph">04</span>
          <span class="sidebar-label">Vídeos</span>
        </a>
        <a href="/pages/dice.html" class="sidebar-link" data-page="dice" title="Painel de Dados">
          <span class="sidebar-glyph">05</span>
          <span class="sidebar-label">Painel de Dados</span>
        </a>
      </nav>

      <div class="sidebar-footer" id="sidebar-auth"></div>
    </aside>

    <!-- Modal de Autenticação (Imagem SHA-256 + Chave Textual) -->
    <div class="modal-backdrop" id="key-modal">
      <div class="modal-box">
        <div class="modal-corner tl"></div>
        <div class="modal-corner tr"></div>
        <div class="modal-corner bl"></div>
        <div class="modal-corner br"></div>

        <div class="modal-inner">
          <div class="modal-header">
            <div class="modal-kicker font-mono">[AUTENTICAÇÃO DE ARQUIVO]</div>
            <h2 class="modal-title font-cinzel">Acesso Restrito</h2>
            <p class="modal-subtitle">
              Apresente a imagem-selo original (verificação SHA-256 local) ou insira a chave de emergência.
            </p>
          </div>

          <div class="modal-tabs" role="tablist">
            <button class="modal-tab active" data-tab="image" role="tab">Selo (Imagem)</button>
            <button class="modal-tab" data-tab="text" role="tab">Chave Textual</button>
          </div>

          <!-- Painel 1: Upload / Drop de Imagem SHA-256 -->
          <div class="modal-panel active" id="panel-image">
            <label class="dropzone-seal" id="seal-dropzone" for="seal-file-input">
              <input id="seal-file-input" type="file" accept="image/*" hidden />
              <span class="dropzone-title font-mono">ARRASTE A IMAGEM-SELO OU CLIQUE</span>
              <span class="dropzone-hint font-mono" id="seal-file-status">
                Nenhum arquivo selecionado · O arquivo não é enviado ao servidor
              </span>
            </label>
            <p class="modal-note font-mono">
              Aviso: utilize o arquivo original fornecido pelo Narrador (sem reenvio comprimido por mensageiros).
            </p>
          </div>

          <!-- Painel 2: Chave Textual de Emergência -->
          <div class="modal-panel" id="panel-text">
            <div class="modal-field">
              <label class="modal-label" for="key-input">Chave de Emergência</label>
              <input
                id="key-input"
                type="password"
                class="input-dark modal-input"
                placeholder="············"
                autocomplete="off"
              />
            </div>
          </div>

          <p class="modal-error" id="key-error"></p>

          <div class="modal-actions">
            <button class="btn-ghost" id="modal-cancel">Recuar</button>
            <button class="btn-primary" id="modal-submit">Validar Selo</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function buildFooter() {
  return `
    <div class="footer-top-line"></div>
    <div class="footer-inner">
      <div class="footer-logo">
        <span class="footer-logo-symbol">†</span>
        <span class="footer-logo-text">FEAR CITY // ARQUIVO INTERNO</span>
      </div>
      <p class="footer-copy">
        fearcity.com.br · Baseado em <em>Vampiro: A Máscara</em>
      </p>
    </div>
  `;
}

// ─── Inicialização da Sidebar ───────────────────────────────────────────────

function initSidebar() {
  document.body.classList.add('has-sidebar');

  const savedCollapsed = localStorage.getItem(CONFIG.STORAGE.SIDEBAR_COLLAPSED) === '1';
  if (savedCollapsed) {
    document.body.classList.add('sidebar-collapsed');
  }

  const collapseBtn = document.getElementById('sidebar-collapse-btn');
  const syncCollapseLabel = () => {
    const collapsed = document.body.classList.contains('sidebar-collapsed');
    if (collapseBtn) {
      collapseBtn.textContent = collapsed ? '»' : '«';
      collapseBtn.title = collapsed ? 'Expandir menu' : 'Recolher menu';
    }
  };
  syncCollapseLabel();

  collapseBtn?.addEventListener('click', () => {
    document.body.classList.toggle('sidebar-collapsed');
    const isCollapsed = document.body.classList.contains('sidebar-collapsed');
    localStorage.setItem(CONFIG.STORAGE.SIDEBAR_COLLAPSED, isCollapsed ? '1' : '0');
    syncCollapseLabel();
  });

  const path = window.location.pathname;
  document.querySelectorAll('.sidebar-link[data-page]').forEach(el => {
    const page = el.dataset.page;
    const isActive =
      (page === 'home'       && (path === '/' || path.endsWith('/index.html'))) ||
      (page === 'chronicle'  && (path.includes('chronicle') || path.includes('chapter'))) ||
      (page === 'history'    && path.includes('history')) ||
      (page === 'characters' && path.includes('characters')) ||
      (page === 'media'      && path.includes('media')) ||
      (page === 'dice'       && path.includes('dice'));
    if (isActive) el.classList.add('active');
  });

  const mobileBtn = document.getElementById('mobile-menu-btn');
  const backdrop  = document.getElementById('sidebar-backdrop');
  const closeMobile = () => document.body.classList.remove('sidebar-mobile-open');

  mobileBtn?.addEventListener('click', () => {
    document.body.classList.toggle('sidebar-mobile-open');
  });
  backdrop?.addEventListener('click', closeMobile);
  document.querySelectorAll('.sidebar-link').forEach(link => {
    link.addEventListener('click', closeMobile);
  });

  document.getElementById('mobile-key-shortcut')?.addEventListener('click', () => {
    if (Access.getSession().isAuthenticated) {
      Access.lock();
    } else {
      openModal();
    }
  });

  updateAuthUI();
}

function updateAuthUI() {
  const session = Access.getSession();
  const container = document.getElementById('sidebar-auth');
  const mobileShortcut = document.getElementById('mobile-key-shortcut');
  if (!container) return;

  if (session.isAuthenticated) {
    container.innerHTML = `
      <div class="sidebar-auth-box authenticated">
        <div class="auth-status font-mono" title="${session.codename}">
          <span class="status-dot"></span>
          <span class="sidebar-label">${session.codename}</span>
        </div>
        <button class="btn-logout sidebar-label" id="btn-logout">[ENCERRAR SESSÃO]</button>
      </div>
    `;
    document.getElementById('btn-logout')?.addEventListener('click', () => Access.lock());
    if (mobileShortcut) mobileShortcut.textContent = '[SAIR]';
  } else {
    container.innerHTML = `
      <button class="btn-ghost sidebar-auth-btn" id="btn-open-modal" title="Apresentar Selo">
        <span class="sidebar-glyph">§</span>
        <span class="sidebar-label">Usar Selo</span>
      </button>
    `;
    document.getElementById('btn-open-modal')?.addEventListener('click', openModal);
    if (mobileShortcut) mobileShortcut.textContent = '[SELO]';
  }
}

// ─── Modal SHA-256 + Fallback Textual ───────────────────────────────────────

function initModal() {
  const modal      = document.getElementById('key-modal');
  const input      = document.getElementById('key-input');
  const fileInput  = document.getElementById('seal-file-input');
  const dropzone   = document.getElementById('seal-dropzone');
  const fileStatus = document.getElementById('seal-file-status');
  const errorEl    = document.getElementById('key-error');
  const btnSubmit  = document.getElementById('modal-submit');
  const btnCancel  = document.getElementById('modal-cancel');
  const tabs       = document.querySelectorAll('.modal-tab');

  let activeTab = 'image';
  let computedHash = null;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      activeTab = tab.dataset.tab;
      tabs.forEach(t => t.classList.toggle('active', t === tab));
      document.getElementById('panel-image')?.classList.toggle('active', activeTab === 'image');
      document.getElementById('panel-text')?.classList.toggle('active', activeTab === 'text');
      errorEl.classList.remove('visible');
      if (activeTab === 'text') setTimeout(() => input?.focus(), 60);
    });
  });

  async function processFile(file) {
    if (!file) return;
    errorEl.classList.remove('visible');
    fileStatus.textContent = `Calculando SHA-256 de "${file.name}"...`;
    try {
      computedHash = await Access.hashFileSHA256(file);
      dropzone.classList.add('has-file');
      fileStatus.textContent = `${file.name} · SHA256: ${computedHash.slice(0, 16)}...`;
    } catch (err) {
      computedHash = null;
      dropzone.classList.remove('has-file');
      errorEl.textContent = err.message;
      errorEl.classList.add('visible');
    }
  }

  fileInput?.addEventListener('change', (e) => processFile(e.target.files?.[0]));

  dropzone?.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });
  dropzone?.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
  dropzone?.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    processFile(e.dataTransfer?.files?.[0]);
  });

  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  btnCancel?.addEventListener('click', closeModal);
  btnSubmit?.addEventListener('click', submitAuth);
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submitAuth();
  });

  async function submitAuth() {
    errorEl.classList.remove('visible');
    let payload = '';
    let method = activeTab === 'image' ? 'sha256' : 'text';

    if (activeTab === 'image') {
      if (!computedHash) {
        errorEl.textContent = 'Selecione a imagem-selo antes de validar.';
        errorEl.classList.add('visible');
        return;
      }
      payload = computedHash;
    } else {
      payload = input.value.trim();
      if (!payload) return;
    }

    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Verificando...';

    await new Promise(r => setTimeout(r, 350));
    const result = await Access.unlock(payload, method);

    if (result.ok) {
      computedHash = null;
      if (fileInput) fileInput.value = '';
      dropzone?.classList.remove('has-file');
      if (fileStatus) fileStatus.textContent = 'Nenhum arquivo selecionado · O arquivo não é enviado ao servidor';
      closeModal();
    } else {
      errorEl.textContent = result.error;
      errorEl.classList.add('visible');
      if (activeTab === 'text') {
        input.value = '';
        input.focus();
      }
    }

    btnSubmit.disabled = false;
    btnSubmit.textContent = 'Validar Selo';
  }
}

function openModal() {
  const modal = document.getElementById('key-modal');
  const errorEl = document.getElementById('key-error');
  if (!modal) return;
  modal.classList.add('open');
  if (errorEl) errorEl.classList.remove('visible');
}

function closeModal() {
  document.getElementById('key-modal')?.classList.remove('open');
}

window.openAccessModal = openModal;

function LockedContent(label = 'Conteúdo Restrito') {
  return `
    <div class="locked-content">
      <div class="locked-placeholder">
        <span style="width:75%"></span>
        <span style="width:100%"></span>
        <span style="width:83%"></span>
        <span style="width:66%"></span>
      </div>
      <div class="locked-overlay">
        <div class="locked-code font-mono">[ACESSO NEGADO // 403]</div>
        <p class="locked-label font-cinzel">${label}</p>
        <p class="locked-hint">Apresente o selo de imagem ou a chave fornecida pelo Narrador.</p>
        <button class="btn-primary" onclick="window.openAccessModal()" style="font-size:0.75rem;padding:0.5rem 1rem">
          Apresentar Selo
        </button>
      </div>
    </div>
  `;
}

window.LockedContent = LockedContent;
