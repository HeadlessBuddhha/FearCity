/**
 * characters.js — Diretório de Dossiês e Histórico (Estética Blog Conspiracionista Retrô)
 * Substitui integralmente as fichas mecânicas pelo background narrativo e anexos privados.
 */

const MOCK_DOSSIERS = [
  {
    id: 'char-001',
    fileCode: 'FC-NYC-001',
    name: 'Valentina Greco',
    alias: 'A Advogada de Midtown',
    affiliation: 'Toreador // Círculo Externo',
    status: 'ATIVO',
    district: 'Lower Manhattan / Centro Histórico',
    lastUpdate: '1975-11-04',
    photo: '/assets/images/personagens/valentina.jpg',
    summary: 'Advogada criminalista cujo nome passou a surgir em registros noturnos ligados a galerias privadas e desaparecimentos sem inquérito aberto.',
    timeline: [
      {
        date: '1971 · MANHATTAN',
        heading: 'Primeiros registros públicos',
        text: 'Formada com distinção, atuou na defesa de figuras ligadas ao mercado de arte do SoHo. Testemunhas relatam mudança abrupta em sua rotina após o outono de 1973, passando a atender clientes apenas após o anoitecer.',
      },
      {
        date: '1974 · INCIDENTE NA 42ND ST',
        heading: 'O processo arquivado',
        text: 'Um inquérito envolvendo um patrono desaparecido foi encerrado em 48 horas sem justificativa formal. As fitas de depoimento sumiram do arquivo municipal na mesma semana.',
      },
      {
        date: '1975 · CRISE FISCAL',
        heading: 'Conexão com Fear City',
        text: 'Com a redução do policiamento noturno, seu escritório tornou-se ponto de encontro recorrente entre intermediários políticos, marchands e figuras que não constam em nenhum censo.',
      },
    ],
    evidenceLinks: [
      'Recorte do NY Post (14/10/1974) — página 11, nota de rodapé',
      'Registro de propriedade: edifício anexo sem matrícula ativa',
      'Testemunho anônimo #09 — "Ela não pisca sob a luz fluorescente"',
    ],
    privateDossier: {
      clearance: 'NÍVEL SANGUE // PORTADOR: VALENTINA',
      notes: [
        'Seu senhor mantém dívida não declarada junto à corte local; qualquer falha pública expõe ambos.',
        'Contato infiltrado no cartório central: procurar por "H. Miller" às terças-feiras, após 01h00.',
        'Sabe que uma das testemunhas do incidente de 1974 sobreviveu e está escondida no Brooklyn.',
      ],
    },
  },
];

// ─── Fetch ──────────────────────────────────────────────────────────────────

async function fetchDossiers() {
  try {
    const session = Access.getSession();
    const res = await fetch(CONFIG.ENDPOINTS.CHARACTERS, {
      headers: session.token ? { 'Authorization': `Bearer ${session.token}` } : {},
    });
    if (res.ok) return await res.json();
  } catch {
    // Fallback local quando offline ou sem endpoint de personagens
  }
  return MOCK_DOSSIERS;
}

// ─── Templates Retrô / Arquivo Conspiracionista ─────────────────────────────

function renderDirectoryIndex(dossiers, activeId) {
  return `
    <div class="retro-directory">
      <div class="retro-dir-bar font-mono">
        <span>INDEX OF /FEAR-CITY/DOSSIERS/</span>
        <span>${dossiers.length} ARQUIVO(S) LOCALIZADO(S)</span>
      </div>
      <div class="retro-dir-list">
        ${dossiers.map(d => `
          <button
            class="retro-dir-item ${d.id === activeId ? 'active' : ''}"
            data-id="${d.id}"
            onclick="selectCharacter('${d.id}')"
          >
            <span class="retro-dir-code font-mono">[${d.fileCode}]</span>
            <span class="retro-dir-name">${d.name}</span>
            <span class="retro-dir-meta font-mono">${d.status} · ${d.lastUpdate}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

function renderPrivateSection(char) {
  const canReadPrivate = Access.canViewPrivateDossier(char.id);

  if (!canReadPrivate) {
    return `
      <section class="classified-box locked">
        <div class="classified-bar font-mono">
          <span>[ANEXO PRIVADO // RESTRITO AO PORTADOR DO SELO]</span>
          <span>STATUS: SELADO</span>
        </div>
        <div class="classified-body">
          <p class="font-mono redacted-line">
            ARQUIVO CONFIDENCIAL: <span class="redacted">████████████ ███████ █████████</span>
          </p>
          <p class="font-mono redacted-line">
            CONTATOS &amp; SEGREDOS: <span class="redacted">██████ ██████████████ █████</span>
          </p>
          <p class="classified-hint">
            Somente o jogador portador da imagem-selo deste personagem (ou o Narrador) pode decifrar este anexo e acessar o bloco de anotações pessoais.
          </p>
          <button class="btn-primary" onclick="window.openAccessModal()" style="font-size:0.75rem;padding:0.5rem 1.125rem">
            Apresentar Imagem-Selo (SHA-256)
          </button>
        </div>
      </section>
    `;
  }

  return `
    <section class="classified-box unlocked animate-fade-in">
      <div class="classified-bar font-mono">
        <span>[ANEXO DESBLOQUEADO // ${char.privateDossier?.clearance || 'ACESSO CONCEDIDO'}]</span>
        <span>STATUS: LEGÍVEL</span>
      </div>
      <div class="classified-body">
        <ul class="classified-list">
          ${(char.privateDossier?.notes || []).map(item => `<li>${item}</li>`).join('')}
        </ul>

        <div class="retro-divider"></div>

        <div class="annotations-header">
          <h3 class="retro-subheading font-mono">&gt; DIÁRIO DE CAMPO DO JOGADOR (SYNC LOCAL-FIRST)</h3>
          <span class="sync-status synced" id="sync-status">[SINCRONIZADO]</span>
        </div>
        <textarea
          id="annotations-textarea"
          class="input-dark retro-textarea"
          placeholder="Registre pistas, suspeitas, nomes e conexões da sessão..."
        ></textarea>
        <p class="annotations-hint font-mono">
          Salvo automaticamente no navegador · Sincronizado quando a API estiver ativa.
        </p>
      </div>
    </section>
  `;
}

function renderDossierPost(char) {
  const photoHtml = char.photo
    ? `<img
        src="${char.photo}"
        alt="Registro fotográfico: ${char.name}"
        class="dossier-photo"
        onerror="this.parentElement.innerHTML='<div class=\'dossier-photo-fallback font-mono\'>[SEM FOTO]</div>'"
      />`
    : `<div class="dossier-photo-fallback font-mono">[SEM FOTO]</div>`;

  return `
    <article class="dossier-post animate-fade-in">
      <header class="dossier-post-header">
        <div class="dossier-post-topbar font-mono">
          <span>POSTADO NO ARQUIVO: ${char.fileCode}</span>
          <span>ATUALIZADO EM ${char.lastUpdate}</span>
        </div>

        <div class="dossier-identity">
          <figure class="dossier-photo-frame">
            ${photoHtml}
            <figcaption class="font-mono">FIG.01 // ${char.fileCode}</figcaption>
          </figure>

          <div class="dossier-meta">
            <h2 class="dossier-name font-cinzel">${char.name}</h2>
            <p class="dossier-alias font-mono">// "${char.alias || 'Sem alcunha registrada'}"</p>

            <dl class="dossier-meta-grid font-mono">
              <div><dt>AFILIAÇÃO:</dt><dd>${char.affiliation || 'Desconhecida'}</dd></div>
              <div><dt>ZONA DE ATUAÇÃO:</dt><dd>${char.district || 'Não confirmada'}</dd></div>
              <div><dt>SITUAÇÃO:</dt><dd class="status-tag">${char.status || 'ATIVO'}</dd></div>
            </dl>

            <p class="dossier-summary">${char.summary}</p>
          </div>
        </div>
      </header>

      <div class="dossier-section">
        <h3 class="retro-subheading font-mono">&gt; HISTÓRICO E REGISTROS CONHECIDOS</h3>
        <div class="dossier-timeline">
          ${(char.timeline || []).map(entry => `
            <div class="timeline-entry">
              <div class="timeline-date font-mono">[${entry.date}]</div>
              <h4 class="timeline-heading">${entry.heading}</h4>
              <p class="timeline-text">${entry.text}</p>
            </div>
          `).join('')}
        </div>
      </div>

      ${char.evidenceLinks?.length ? `
        <div class="dossier-section">
          <h3 class="retro-subheading font-mono">&gt; FONTES E INDÍCIOS COLETADOS</h3>
          <ul class="evidence-list font-mono">
            ${char.evidenceLinks.map(ev => `<li><span>+</span> ${ev}</li>`).join('')}
          </ul>
        </div>
      ` : ''}

      ${renderPrivateSection(char)}
    </article>
  `;
}

// ─── Controle de Estado ─────────────────────────────────────────────────────

let annotationSync = null;
let _dossiers = [];
let _selectedId = null;

function selectCharacter(id) {
  const char = _dossiers.find(d => d.id === id);
  if (!char) return;
  _selectedId = id;

  document.querySelectorAll('.retro-dir-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.id === id);
  });

  const postEl = document.getElementById('dossier-view');
  if (postEl) postEl.innerHTML = renderDossierPost(char);

  if (annotationSync) {
    annotationSync.destroy();
    annotationSync = null;
  }

  if (Access.canViewPrivateDossier(char.id)) {
    annotationSync = new AnnotationSync(char.id);
    const textarea = document.getElementById('annotations-textarea');
    const statusEl = document.getElementById('sync-status');

    annotationSync.onChange(state => {
      if (textarea && textarea.value !== state.content) textarea.value = state.content;
      if (statusEl) {
        statusEl.className = `sync-status ${state.syncStatus}`;
        statusEl.textContent =
          state.syncStatus === 'synced'  ? '[SINCRONIZADO]' :
          state.syncStatus === 'pending' ? '[SALVANDO...]'  : '[ERRO SYNC]';
      }
    });

    textarea?.addEventListener('input', e => annotationSync.update(e.target.value));
  }
}

async function initCharacters() {
  const root = document.getElementById('characters-root');
  if (!root) return;

  if (annotationSync) {
    annotationSync.destroy();
    annotationSync = null;
  }

  _dossiers = await fetchDossiers();
  const targetId = _selectedId && _dossiers.some(d => d.id === _selectedId)
    ? _selectedId
    : _dossiers[0]?.id;

  root.innerHTML = `
    <div class="retro-notice-bar font-mono">
      <span>AVISO DO ARQUIVISTA:</span>
      Fichas técnicas foram expurgadas. Este índice reúne apenas históricos públicos e anexos sigilosos liberados via selo SHA-256.
    </div>
    ${renderDirectoryIndex(_dossiers, targetId)}
    <div id="dossier-view"></div>
  `;

  if (targetId) selectCharacter(targetId);
}

window.selectCharacter = selectCharacter;
window.addEventListener('accesschanged', initCharacters);
document.addEventListener('DOMContentLoaded', initCharacters);
