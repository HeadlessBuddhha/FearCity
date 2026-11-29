/**
 * access.js — Controle de sessão, cálculo SHA-256 local e validação de selo
 */

const Access = (() => {
  const EMPTY_SESSION = {
    isAuthenticated: false,
    accessLevel: 'public',
    role: 'guest',
    characterId: null,
    codename: null,
    token: null,
  };

  let _session = _loadSession();

  function _loadSession() {
    try {
      const raw = localStorage.getItem(CONFIG.STORAGE.SESSION);
      return raw ? { ...EMPTY_SESSION, ...JSON.parse(raw) } : { ...EMPTY_SESSION };
    } catch {
      return { ...EMPTY_SESSION };
    }
  }

  function _saveSession(session) {
    _session = { ...EMPTY_SESSION, ...session };
    localStorage.setItem(CONFIG.STORAGE.SESSION, JSON.stringify(_session));
    window.dispatchEvent(new CustomEvent('sessionchange', { detail: _session }));
  }

  function getSession() {
    return { ..._session };
  }

  function hasAccess(level) {
    if (level === 'public') return true;
    return _session.isAuthenticated && _session.accessLevel === 'restricted';
  }

  /**
   * Verifica se o usuário autenticado pode ler o anexo privado de um personagem específico.
   * O Narrador (role === 'storyteller') acessa todos os dossiês.
   */
  function canViewPrivateDossier(characterId) {
    if (!_session.isAuthenticated) return false;
    if (_session.role === 'storyteller' || _session.characterId === '*') return true;
    return _session.characterId === characterId;
  }

  /**
   * Gera o hash SHA-256 hexadecimal de qualquer arquivo (ex: imagem-selo) no cliente.
   * O arquivo original nunca sai do navegador do jogador.
   */
  async function hashFileSHA256(file) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error('Ambiente sem suporte a Web Crypto API (HTTPS obrigatório).');
    }
    const buffer = await file.arrayBuffer();
    const digest = await window.crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(digest))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  /**
   * Valida chave textual ou hash SHA-256 contra o endpoint configurado.
   * @param {string} keyOrHash
   * @param {'text'|'sha256'} method
   */
  async function unlock(keyOrHash, method = 'text') {
    try {
      const res = await fetch(CONFIG.ENDPOINTS.VALIDATE_KEY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: keyOrHash, method }),
      });

      if (res.ok) {
        const data = await res.json();
        _saveSession({
          isAuthenticated: true,
          accessLevel: data.accessLevel || 'restricted',
          role:        data.role || 'player',
          characterId: data.characterId || '*',
          codename:    data.codename || 'Portador do Selo',
          token:       data.token || null,
        });
        return { ok: true, session: getSession() };
      }

      if (res.status === 401) {
        return {
          ok: false,
          error: method === 'sha256'
            ? 'Assinatura SHA-256 rejeitada. Verifique se a imagem não foi comprimida.'
            : 'Chave inválida. O arquivo não reconhece este selo.',
        };
      }

      return { ok: false, error: 'Falha na validação do selo. Tente novamente.' };
    } catch (err) {
      console.error('[Access] Falha na requisição:', err);
      return { ok: false, error: 'Servidor indisponível no momento.' };
    }
  }

  function lock() {
    localStorage.removeItem(CONFIG.STORAGE.SESSION);
    _saveSession({ ...EMPTY_SESSION });
  }

  return {
    getSession,
    hasAccess,
    canViewPrivateDossier,
    hashFileSHA256,
    unlock,
    lock,
  };
})();
