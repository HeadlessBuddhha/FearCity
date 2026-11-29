/**
 * config.js — Configuração central (fearcity.com.br / Vercel)
 */

const IS_LOCAL = ['localhost', '127.0.0.1'].includes(window.location.hostname);

// Em produção na Vercel, '/api' aciona as Serverless Functions do próprio domínio.
// Caso mantenha o FastAPI separado, substitua pela URL pública do serviço.
const API_BASE_URL = IS_LOCAL ? 'http://localhost:8000' : '/api';

const CONFIG = Object.freeze({
  API_BASE_URL,

  // Substitua pela URL real do aplicativo de dados hospedado na Vercel ou Supabase
  DICE_APP_URL: 'https://seu-painel-de-dados.vercel.app',

  ENDPOINTS: {
    VALIDATE_KEY: IS_LOCAL
      ? `${API_BASE_URL}/auth/validate-key`
      : `${API_BASE_URL}/validate-key`,
    CHAPTERS:    `${API_BASE_URL}/chapters`,
    CHARACTERS:  `${API_BASE_URL}/characters`,
    ANNOTATIONS: `${API_BASE_URL}/annotations`,
  },

  STORAGE: {
    SESSION:           'fc_session',
    SIDEBAR_COLLAPSED: 'fc_sidebar_collapsed',
    ANNOTATION:        (charId) => `fc_annotation_${charId}`,
  },

  VIDEOS_JSON: '/assets/data/videos.json',
});
