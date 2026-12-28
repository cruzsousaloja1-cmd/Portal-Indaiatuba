import type { VideoRubiGerado } from '../types';

const DB_NAME = 'indaia_news_rascunhos_video_db';
const DB_VERSION = 1;
const STORE_NAME = 'rascunhos';
const MAX_RASCUNHOS_POR_CONTA = 12;

export const EVENTO_RASCUNHOS_VIDEO_ATUALIZADO = 'indaia-news:rascunhos-video-atualizados';

interface RegistroRascunho {
  chave: string; // `${contaKey}::${videoId}`
  contaKey: string;
  video: VideoRubiGerado;
  salvoEm: number;
}

const memoriaFallback = new Map<string, RegistroRascunho>();

export function normalizarChaveContaVideo(identificadores: Array<string | undefined | null>): string {
  for (const raw of identificadores) {
    const limpo = String(raw || '').trim().toLowerCase();
    if (limpo) return limpo;
  }
  return 'padrao';
}

function abrirDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'chave' });
          store.createIndex('contaKey', 'contaKey', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function emitirEventoAtualizacao(contaKey: string) {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(
      new CustomEvent(EVENTO_RASCUNHOS_VIDEO_ATUALIZADO, { detail: { contaKey } })
    );
  } catch {
    // ignora
  }
}

export async function salvarRascunhoVideoLocal(
  contaKeyBruta: string,
  video: VideoRubiGerado
): Promise<void> {
  if (!video?.id || !video?.videoUrl) return;
  const contaKey = normalizarChaveContaVideo([contaKeyBruta]);
  const ehPublicado =
    video.statusVideo === 'publicado' ||
    (Boolean(video.publicacaoId) && !video.rascunho && video.statusVideo !== 'rascunho');
  const videoRascunho: VideoRubiGerado = {
    ...video,
    statusVideo: ehPublicado ? 'publicado' : 'rascunho',
    rascunho: !ehPublicado,
  };
  const registro: RegistroRascunho = {
    chave: `${contaKey}::${video.id}`,
    contaKey,
    video: videoRascunho,
    salvoEm: Date.parse(video.criadoEm || '') || Date.now(),
  };
  memoriaFallback.set(registro.chave, registro);

  const db = await abrirDb();
  if (!db) {
    emitirEventoAtualizacao(contaKey);
    return;
  }

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(registro);

      // Limita quantidade de rascunhos salvos por conta
      const idx = store.index('contaKey');
      const reqTodos = idx.getAll(contaKey);
      reqTodos.onsuccess = () => {
        const todos = (reqTodos.result as RegistroRascunho[] | undefined) || [];
        todos.sort((a, b) => (b.salvoEm || 0) - (a.salvoEm || 0));
        if (todos.length > MAX_RASCUNHOS_POR_CONTA) {
          for (const antigo of todos.slice(MAX_RASCUNHOS_POR_CONTA)) {
            store.delete(antigo.chave);
            memoriaFallback.delete(antigo.chave);
          }
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
  db.close();
  emitirEventoAtualizacao(contaKey);
}

export function normalizarListaChavesContaVideo(
  identificadores: Array<string | undefined | null>
): string[] {
  const unicos = new Set<string>();
  for (const raw of identificadores) {
    const limpo = String(raw || '').trim().toLowerCase();
    if (limpo) unicos.add(limpo);
  }
  return unicos.size > 0 ? Array.from(unicos) : ['padrao'];
}

export async function salvarRascunhoVideoEmIdentificadores(
  identificadores: Array<string | undefined | null>,
  video: VideoRubiGerado
): Promise<void> {
  const chavePrincipal = normalizarChaveContaVideo(identificadores);
  await salvarRascunhoVideoLocal(chavePrincipal, video);
}

export async function listarRascunhosVideosLocal(
  contaKeyBruta: string
): Promise<VideoRubiGerado[]> {
  const contaKey = normalizarChaveContaVideo([contaKeyBruta]);
  const daMemoria = Array.from(memoriaFallback.values())
    .filter((r) => r.contaKey === contaKey)
    .sort((a, b) => (b.salvoEm || 0) - (a.salvoEm || 0))
    .map((r) => r.video);

  const db = await abrirDb();
  if (!db) return daMemoria;

  const doDb = await new Promise<VideoRubiGerado[]>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const idx = tx.objectStore(STORE_NAME).index('contaKey');
      const req = idx.getAll(contaKey);
      req.onsuccess = () => {
        const lista = (req.result as RegistroRascunho[] | undefined) || [];
        lista.sort((a, b) => (b.salvoEm || 0) - (a.salvoEm || 0));
        resolve(lista.map((r) => r.video));
      };
      req.onerror = () => resolve(daMemoria);
    } catch {
      resolve(daMemoria);
    }
  });
  db.close();
  return mesclarVideosUnicos(doDb, daMemoria);
}

export async function listarRascunhosVideosPorIdentificadores(
  identificadores: Array<string | undefined | null>
): Promise<VideoRubiGerado[]> {
  const chaves = normalizarListaChavesContaVideo(identificadores);
  const listas = await Promise.all(chaves.map((ch) => listarRascunhosVideosLocal(ch)));
  return mesclarVideosUnicos(...listas);
}

export async function removerRascunhoVideoLocal(
  contaKeyBruta: string,
  videoId: string
): Promise<void> {
  if (!videoId) return;
  const contaKey = normalizarChaveContaVideo([contaKeyBruta]);
  const chave = `${contaKey}::${videoId}`;
  memoriaFallback.delete(chave);

  const db = await abrirDb();
  if (!db) {
    emitirEventoAtualizacao(contaKey);
    return;
  }

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(chave);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
  db.close();
  emitirEventoAtualizacao(contaKey);
}

export async function removerRascunhoVideoPorIdentificadores(
  identificadores: Array<string | undefined | null>,
  videoId: string
): Promise<void> {
  if (!videoId) return;
  const chaves = normalizarListaChavesContaVideo(identificadores);
  await Promise.all(chaves.map((ch) => removerRascunhoVideoLocal(ch, videoId)));
}

export function mesclarVideosUnicos(
  ...listas: Array<Array<VideoRubiGerado | null | undefined> | undefined>
): VideoRubiGerado[] {
  const mapa = new Map<string, VideoRubiGerado>();
  for (const lista of listas) {
    if (!Array.isArray(lista)) continue;
    for (const v of lista) {
      if (!v || !v.id || !v.videoUrl) continue;
      const existente = mapa.get(v.id);
      if (!existente) {
        mapa.set(v.id, v);
      } else {
        // Prioriza versão publicada ou com streamUrl permanente
        const vEhPublicado =
          v.statusVideo === 'publicado' ||
          (Boolean(v.publicacaoId) && !v.rascunho && v.statusVideo !== 'rascunho');
        const exEhPublicado =
          existente.statusVideo === 'publicado' ||
          (Boolean(existente.publicacaoId) && !existente.rascunho && existente.statusVideo !== 'rascunho');
        if (vEhPublicado && !exEhPublicado) {
          mapa.set(v.id, { ...existente, ...v, statusVideo: 'publicado', rascunho: false });
        } else if (!vEhPublicado && exEhPublicado) {
          mapa.set(v.id, { ...v, ...existente, statusVideo: 'publicado', rascunho: false });
        } else {
          const tsV = Date.parse(v.publicadoEm || v.criadoEm || '') || 0;
          const tsEx = Date.parse(existente.publicadoEm || existente.criadoEm || '') || 0;
          if (tsV >= tsEx) mapa.set(v.id, v);
        }
      }
    }
  }
  return Array.from(mapa.values()).sort((a, b) => {
    const tsA = Date.parse(a.publicadoEm || a.criadoEm || '') || 0;
    const tsB = Date.parse(b.publicadoEm || b.criadoEm || '') || 0;
    return tsB - tsA;
  });
}
