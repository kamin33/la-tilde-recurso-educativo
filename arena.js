/* La Tilde · Arena multijugador (modo online, Supabase).
   Modo de juego: identificar la clase de la palabra (aguda, grave,
   esdrújula, sobreesdrújula). 10 palabras por partida, 10 s por palabra.
   Puntos: 100 por acierto + 10 por cada segundo restante + 20 por cada
   acierto seguido (racha). Fallo o tiempo agotado = 0 y la racha se rompe.
   Salas versus 1v1 con código, ritmo propio (cada uno avanza a su
   velocidad, mismo set de palabras por semilla) y marcador en vivo.
   Las 5 misiones no se tocan: Arena vive en su propio overlay (#arena-root)
   y se abre desde el botón "Arena" de la cabecera. */
(function () {
  'use strict';

  /* ================= Config ================= */
  var WORDS_PER_MATCH = 10;
  var SECONDS_PER_WORD = 10;
  var POINTS_BASE = 100;
  var POINTS_PER_SECOND = 10;
  var POINTS_STREAK = 20;
  var QUOTA = { aguda: 3, grave: 3, 'esdrújula': 2, sobreesdrújula: 2 };
  var TABLE = 'arena_scores';
  var LS_ID = 'latilde:arena:id';
  var LS_NAME = 'latilde:arena:nombre';
  var CLASES = ['aguda', 'grave', 'esdrújula', 'sobreesdrújula'];
  var ROOM_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; /* sin 0/O/1/I/L */
  var FEEDBACK_MS = 1200; /* pausa tras responder antes de avanzar */
  var RIVAL_TIMEOUT_MS = 60000; /* espera al rival tras terminar */

  /* ================= Utilidades ================= */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'p-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e9).toString(36);
  }
  function mulberry32(seed) {
    var a = seed | 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffleSeeded(arr, rand) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ================= Identidad ================= */
  function playerId() {
    try {
      var id = localStorage.getItem(LS_ID);
      if (!id) { id = uuid(); localStorage.setItem(LS_ID, id); }
      return id;
    } catch (e) { return uuid(); }
  }
  function playerName() {
    try { return (localStorage.getItem(LS_NAME) || '').trim(); } catch (e) { return ''; }
  }
  function setPlayerName(n) {
    try { localStorage.setItem(LS_NAME, n); } catch (e) { /* sin storage */ }
  }

  /* ================= Banco ================= */
  var BANCO = null; /* [{palabra, silabas[], tonica, clase}] */
  var POR_CLASE = null;
  function parseEntry(e) {
    var p = String(e).split('|');
    if (p.length < 4) return null;
    return {
      palabra: p[0],
      silabas: p[1].split('-'),
      tonica: parseInt(p[2], 10),
      clase: p[3]
    };
  }
  function globalEntradas() {
    /* vigiladas.js declara `const entradasVigiladas` (global léxico, no
       propiedad de window), así que se lee el identificador directo. */
    try {
      if (typeof entradasVigiladas !== 'undefined') return entradasVigiladas;
    } catch (e) { /* no definido */ }
    if (typeof window !== 'undefined' && window.entradasVigiladas) return window.entradasVigiladas;
    return null;
  }
  function buildBank() {
    var seen = {};
    var list = [];
    function add(entries) {
      (entries || []).forEach(function (e) {
        var w = parseEntry(e);
        if (!w || !w.palabra || !w.clase) return;
        var k = w.palabra.toLowerCase();
        if (seen[k]) return;
        seen[k] = true;
        list.push(w);
      });
    }
    add(globalEntradas()); /* banco base de M5 (263) */
    add(window.ARENA_BANCO_EXTRA); /* ampliación Arena (185) */
    /* Respaldo mínimo si ningún banco cargó (no debería pasar). */
    if (!list.length) {
      add(['canción|can-ción|1|aguda', 'árbol|ár-bol|0|grave', 'música|mú-si-ca|0|esdrújula',
        'cuéntamelo|cuén-ta-me-lo|0|sobreesdrújula', 'reloj|re-loj|1|aguda',
        'mesa|me-sa|0|grave', 'teléfono|te-lé-fo-no|1|esdrújula',
        'préstamelo|prés-ta-me-lo|0|sobreesdrújula', 'café|ca-fé|1|aguda',
        'examen|e-xa-men|1|grave']);
    }
    BANCO = list;
    POR_CLASE = { aguda: [], grave: [], 'esdrújula': [], sobreesdrújula: [] };
    list.forEach(function (w) { if (POR_CLASE[w.clase]) POR_CLASE[w.clase].push(w); });
  }
  function getBank() { if (!BANCO) buildBank(); return BANCO; }
  function pickWords(seed) {
    getBank();
    var rand = mulberry32(seed);
    var picked = [];
    CLASES.forEach(function (clase) {
      var pool = shuffleSeeded(POR_CLASE[clase] || [], rand);
      var n = Math.min(QUOTA[clase] || 0, pool.length);
      for (var i = 0; i < n; i++) picked.push(pool[i]);
    });
    /* Si alguna clase se quedó corta, completar con el resto del banco. */
    if (picked.length < WORDS_PER_MATCH) {
      var resto = shuffleSeeded(BANCO.filter(function (w) {
        return picked.indexOf(w) === -1;
      }), rand);
      while (picked.length < WORDS_PER_MATCH && resto.length) picked.push(resto.pop());
    }
    return shuffleSeeded(picked.slice(0, WORDS_PER_MATCH), rand);
  }

  /* ================= Supabase ================= */
  var sb = null;
  function getSB() {
    if (sb) return sb;
    try {
      if (!window.supabase || !window.supabase.createClient) return null;
      var cfg = window.LATILDE_SUPABASE;
      if (!cfg || !cfg.url || !cfg.anonKey) return null;
      sb = window.supabase.createClient(cfg.url, cfg.anonKey);
      return sb;
    } catch (e) { return null; }
  }
  function sbOnline() { return !!getSB(); }
  async function submitScore(mode, score, correct) {
    var client = getSB();
    if (!client) return false;
    try {
      var r = await client.from(TABLE).insert({
        player_id: playerId(),
        player_name: playerName() || 'Editor/a',
        points: score,
        correct: correct,
        total: WORDS_PER_MATCH,
        mode: mode
      });
      return !r.error;
    } catch (e) { return false; }
  }
  async function fetchLeaderboard() {
    var client = getSB();
    if (!client) return null;
    try {
      var r = await client.from(TABLE)
        .select('player_id,player_name,points,correct,created_at')
        .order('points', { ascending: false })
        .limit(100);
      if (r.error || !r.data) return null;
      var best = {};
      r.data.forEach(function (row) {
        if (!best[row.player_id] || row.points > best[row.player_id].points) best[row.player_id] = row;
      });
      return Object.keys(best).map(function (k) { return best[k]; })
        .sort(function (a, b) { return b.points - a.points; })
        .slice(0, 20);
    } catch (e) { return null; }
  }

  /* ================= Estado ================= */
  var root = null;
  var game = null; /* partida en curso */
  var room = null; /* sala versus en curso */
  var rivalFinishTimer = null;
  var editandoNombre = false; /* true: el inicio muestra el campo de nombre en línea */

  function resetGame() {
    if (game && game.timerId) clearInterval(game.timerId);
    if (game && game.advanceId) clearTimeout(game.advanceId);
    game = null;
  }
  function clearRivalTimer() {
    if (rivalFinishTimer) { clearTimeout(rivalFinishTimer); rivalFinishTimer = null; }
  }

  /* ================= Overlay / pantallas ================= */
  function ensureRoot() {
    if (root) return root;
    root = document.getElementById('arena-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'arena-root';
      root.setAttribute('hidden', '');
      document.body.appendChild(root);
    }
    return root;
  }
  function show(html) {
    var r = ensureRoot();
    r.innerHTML = html;
    r.removeAttribute('hidden');
    document.body.classList.add('arena-open');
  }
  function hide() {
    var r = ensureRoot();
    r.setAttribute('hidden', '');
    r.innerHTML = '';
    document.body.classList.remove('arena-open');
  }
  function headerRow(titulo, subtitulo) {
    return '<div class="arena-top">' +
      '<button type="button" class="arena-back" data-arena="volver" aria-label="Volver">← <span>Volver</span></button>' +
      '<div class="arena-kicker">La Tilde · Arena</div>' +
      '<h2 class="arena-title">' + esc(titulo) + '</h2>' +
      (subtitulo ? '<p class="arena-sub">' + esc(subtitulo) + '</p>' : '') +
      '</div>';
  }
  function nombreForm() {
    var n = playerName();
    return '<label class="arena-field"><span>Tu nombre y apellido</span>' +
      '<input id="arena-nombre" type="text" maxlength="40" placeholder="Ej.: Valeria Rodriguez" value="' + esc(n) + '" autocomplete="off"></label>';
  }

  function renderHome() {
    resetGame();
    clearRivalTimer();
    var online = sbOnline();
    var n = playerName();
    show(
      '<div class="arena-card">' +
      headerRow('Arena', 'Identifica la clase de cada palabra. Rápido y sin fallar: así se gana.') +
      '<div class="arena-body">' +
      (editandoNombre
        ? '<div class="arena-join">' + nombreForm() +
          '<button type="button" class="arena-btn arena-btn-primary" data-arena="guardar-nombre">Guardar</button>' +
          '<button type="button" class="arena-btn" data-arena="cancelar-nombre">Cancelar</button></div>'
        : (n ? '<p class="arena-hola">Juegas como <strong>' + esc(n) + '</strong> · <button type="button" class="arena-link" data-arena="cambiar-nombre">cambiar nombre</button></p>' : nombreForm())) +
      '<div id="arena-nombre-zona">' + (n ? '' : '') + '</div>' +
      '<div class="arena-actions">' +
      '<button type="button" class="arena-btn arena-btn-primary" data-arena="solo">Jugar solo</button>' +
      '<button type="button" class="arena-btn arena-btn-primary" data-arena="crear-sala" ' + (online ? '' : 'disabled') + '>Crear sala versus</button>' +
      '<button type="button" class="arena-btn arena-btn-primary" data-arena="crear-grupo" ' + (online ? '' : 'disabled') + '>Crear sala grupal</button>' +
      '</div>' +
      '<div class="arena-join">' +
      '<input id="arena-codigo" type="text" maxlength="4" placeholder="Código de sala" autocomplete="off" ' + (online ? '' : 'disabled') + '>' +
      '<button type="button" class="arena-btn" data-arena="unirse-sala" ' + (online ? '' : 'disabled') + '>Unirse a sala</button>' +
      '</div>' +
      '<p class="arena-error" id="arena-error" hidden></p>' +
      '<div class="arena-actions"><button type="button" class="arena-btn" data-arena="leaderboard" ' + (online ? '' : 'disabled') + '>Ver tabla de posiciones</button></div>' +
      (online ? '' : '<p class="arena-note">Sin conexión a Supabase: puedes jugar solo en este dispositivo, pero la tabla de posiciones y el versus necesitan conexión.</p>') +
      '<p class="arena-note">10 palabras · 10 segundos por palabra · 100 puntos por acierto + 10 por segundo restante + 20 por cada acierto seguido.</p>' +
      '</div></div>'
    );
    var input = $('#arena-nombre', root);
    if (input) input.addEventListener('change', function () { setPlayerName(input.value.trim()); });
  }

  function puntosPorAcierto(segundosRestantes, rachaAntes) {
    var rachaNueva = rachaAntes + 1;
    return POINTS_BASE + POINTS_PER_SECOND * Math.max(0, Math.ceil(segundosRestantes)) + POINTS_STREAK * (rachaNueva - 1);
  }

  /* ================= Motor de partida ================= */
  function startGame(mode, opts) {
    opts = opts || {};
    resetGame();
    clearRivalTimer();
    var seed = (opts.seed != null) ? opts.seed : Math.floor(Math.random() * 1e9);
    game = {
      mode: mode,
      seed: seed,
      words: pickWords(seed),
      index: 0,
      score: 0,
      correct: 0,
      streak: 0,
      timeLeft: SECONDS_PER_WORD,
      deadline: 0,
      timerId: null,
      advanceId: null,
      answered: false,
      finished: false,
      submitted: false,
      rival: { name: (opts.rivalName || ''), score: 0, answered: 0, finished: false, points: 0, correct: 0 },
      rivals: {},
      expected: [],
      lastPoints: 0,
      lastOk: null,
      lastWord: null
    };
    (opts.players || []).forEach(function (pl) {
      if (!pl || !pl.playerId || pl.playerId === playerId()) return;
      game.rivals[pl.playerId] = { name: pl.name || '', score: 0, answered: 0, correct: 0, finished: false };
      game.expected.push(pl.playerId);
    });
    if (mode === 'versus' && !game.rival.name && game.expected.length) {
      game.rival.name = game.rivals[game.expected[0]].name || '';
    }
    renderGame();
    showWord();
  }
  function currentWord() { return game.words[game.index]; }
  function rivalLabel() { return game.rival.name || 'Rival'; }

  function rankingGrupal() {
    var todos = [{ playerId: playerId(), name: playerName() || 'Tú', score: game.score, correct: game.correct, yo: true }];
    Object.keys(game.rivals).forEach(function (pid) {
      var rv = game.rivals[pid];
      todos.push({ playerId: pid, name: rv.name || 'Rival', score: rv.score, correct: rv.correct, yo: false });
    });
    todos.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return b.correct - a.correct;
    });
    return todos;
  }
  function scoreboardHtml() {
    if (game.mode === 'solo') {
      return '<div class="arena-score">Puntos: <strong>' + game.score + '</strong> · Racha: <strong>' + game.streak + '</strong></div>';
    }
    if (game.mode === 'grupal') {
      var rank = rankingGrupal();
      var miPos = 1;
      rank.forEach(function (p, i) { if (p.yo) miPos = i + 1; });
      var lider = rank[0];
      return '<div class="arena-versus-bar">' +
        '<div class="arena-vs-cell arena-vs-you"><span>Tú</span><strong>' + game.score + '</strong><small>' + game.index + '/' + WORDS_PER_MATCH + ' · ' + miPos + '.º de ' + rank.length + '</small></div>' +
        '<div class="arena-vs-mid">VS</div>' +
        '<div class="arena-vs-cell"><span>' + esc(lider.yo ? '¡Vas primero!' : lider.name) + '</span><strong>' + lider.score + '</strong><small>' + rank.length + ' jugadores</small></div>' +
        '</div>';
    }
    return '<div class="arena-versus-bar">' +
      '<div class="arena-vs-cell arena-vs-you"><span>Tú</span><strong>' + game.score + '</strong><small>' + game.index + '/' + WORDS_PER_MATCH + '</small></div>' +
      '<div class="arena-vs-mid">VS</div>' +
      '<div class="arena-vs-cell"><span>' + esc(rivalLabel()) + '</span><strong>' + game.rival.score + '</strong><small>' + game.rival.answered + '/' + WORDS_PER_MATCH + '</small></div>' +
      '</div>';
  }
  function renderGame() {
    var w = currentWord();
    show(
      '<div class="arena-card arena-game">' +
      headerRow(game.mode === 'versus' ? 'Versus' : (game.mode === 'grupal' ? 'Sala grupal' : 'Arena en solitario'), 'Palabra ' + (game.index + 1) + ' de ' + WORDS_PER_MATCH) +
      '<div class="arena-body">' +
      scoreboardHtml() +
      '<div class="arena-timer"><div class="arena-timer-fill" id="arena-timer-fill"></div><span id="arena-timer-num">' + SECONDS_PER_WORD + 's</span></div>' +
      '<div class="arena-word" id="arena-word">' + esc(w.palabra) + '</div>' +
      '<p class="arena-ask">¿Qué clase de palabra es?</p>' +
      '<div class="arena-options" id="arena-options">' +
      CLASES.map(function (c) {
        return '<button type="button" class="arena-opt" data-clase="' + c + '">' + c + '</button>';
      }).join('') +
      '</div>' +
      '<div class="arena-feedback" id="arena-feedback" aria-live="polite"></div>' +
      '</div></div>'
    );
  }
  function refreshScoreboard() {
    var bar = $('.arena-score, .arena-versus-bar', root);
    if (!bar || !game) return;
    var tmp = document.createElement('div');
    tmp.innerHTML = scoreboardHtml();
    bar.replaceWith(tmp.firstElementChild);
  }
  function startTimer() {
    stopTimer();
    game.deadline = Date.now() + SECONDS_PER_WORD * 1000;
    game.timeLeft = SECONDS_PER_WORD;
    game.timerId = setInterval(function () {
      if (!game) return;
      var left = Math.max(0, (game.deadline - Date.now()) / 1000);
      game.timeLeft = left;
      var fill = $('#arena-timer-fill', root);
      var num = $('#arena-timer-num', root);
      if (fill) fill.style.width = (left / SECONDS_PER_WORD * 100) + '%';
      if (num) num.textContent = Math.ceil(left) + 's';
      if (left <= 0) { stopTimer(); onTimeout(); }
    }, 100);
  }
  function stopTimer() {
    if (game && game.timerId) { clearInterval(game.timerId); game.timerId = null; }
  }
  function showWord() {
    if (!game) return;
    game.answered = false;
    renderGame();
    startTimer();
  }
  function silabasHtml(w) {
    return w.silabas.map(function (s, i) {
      return '<span class="arena-sil' + (i === w.tonica ? ' arena-sil-tonica' : '') + '">' + esc(s) + '</span>';
    }).join(' · ');
  }
  function feedbackHtml(ok, puntos, w) {
    var txt = ok
      ? '¡Bien! +' + puntos + ' puntos'
      : 'Era ' + w.clase + ' · 0 puntos';
    return '<div class="arena-fb ' + (ok ? 'arena-fb-ok' : 'arena-fb-no') + '">' + esc(txt) + '</div>' +
      '<div class="arena-fb-word">' + silabasHtml(w) + ' <span class="arena-fb-clase">(' + esc(w.clase) + ')</span></div>';
  }
  function answer(clase) {
    if (!game || game.answered || game.finished) return;
    game.answered = true;
    stopTimer();
    var w = currentWord();
    var ok = (clase === w.clase);
    var puntos = 0;
    if (ok) {
      puntos = puntosPorAcierto(game.timeLeft, game.streak);
      game.streak += 1;
      game.score += puntos;
      game.correct += 1;
    } else {
      game.streak = 0;
    }
    game.lastPoints = puntos;
    game.lastOk = ok;
    game.lastWord = w;
    var fb = $('#arena-feedback', root);
    if (fb) fb.innerHTML = feedbackHtml(ok, puntos, w);
    var btns = root.querySelectorAll('.arena-opt');
    btns.forEach(function (b) {
      b.disabled = true;
      if (b.getAttribute('data-clase') === w.clase) b.classList.add('arena-opt-correcta');
      else if (b.getAttribute('data-clase') === clase) b.classList.add('arena-opt-error');
    });
    refreshScoreboard();
    if (game.mode !== 'solo') broadcast('score', {
      playerId: playerId(), name: playerName(),
      score: game.score, answered: game.index + 1,
      correct: game.correct
    });
    game.advanceId = setTimeout(function () { nextWord(); }, FEEDBACK_MS);
  }
  function onTimeout() {
    if (!game || game.answered || game.finished) return;
    game.answered = true;
    var w = currentWord();
    game.streak = 0;
    game.lastPoints = 0;
    game.lastOk = false;
    game.lastWord = w;
    var fb = $('#arena-feedback', root);
    if (fb) fb.innerHTML = '<div class="arena-fb arena-fb-no">¡Tiempo agotado! Era ' + esc(w.clase) + ' · 0 puntos</div>' +
      '<div class="arena-fb-word">' + silabasHtml(w) + ' <span class="arena-fb-clase">(' + esc(w.clase) + ')</span></div>';
    var btns = root.querySelectorAll('.arena-opt');
    btns.forEach(function (b) {
      b.disabled = true;
      if (b.getAttribute('data-clase') === w.clase) b.classList.add('arena-opt-correcta');
    });
    refreshScoreboard();
    if (game.mode !== 'solo') broadcast('score', {
      playerId: playerId(), name: playerName(),
      score: game.score, answered: game.index + 1,
      correct: game.correct
    });
    game.advanceId = setTimeout(function () { nextWord(); }, FEEDBACK_MS);
  }
  function nextWord() {
    if (!game) return;
    game.index += 1;
    if (game.index >= WORDS_PER_MATCH) { finishGame(); return; }
    showWord();
  }
  function todosTerminaronGrupal() {
    if (!game || game.mode !== 'grupal') return false;
    return game.expected.every(function (pid) {
      var rv = game.rivals[pid];
      return rv && rv.finished;
    });
  }
  function renderEsperaGrupal() {
    var terminados = game.expected.filter(function (pid) { var rv = game.rivals[pid]; return rv && rv.finished; }).length;
    var total = game.expected.length + 1;
    show(
      '<div class="arena-card">' +
      headerRow('Partida terminada', 'Esperando a los demás…') +
      '<div class="arena-body"><div class="arena-big-score">' + game.score + ' puntos</div>' +
      '<p class="arena-sub">Acertaste ' + game.correct + ' de ' + WORDS_PER_MATCH + ' palabras.</p>' +
      '<p class="arena-note">Han terminado ' + (terminados + 1) + ' de ' + total + ' jugadores. Si tardan más de un minuto, verás el resultado con lo que llevan.</p>' +
      '<div class="arena-actions"><button type="button" class="arena-btn" data-arena="salir-sala">Salir de la sala</button></div>' +
      '</div></div>'
    );
  }
  async function finishGame() {
    if (!game || game.finished) return;
    game.finished = true;
    stopTimer();
    if (!game.submitted) {
      game.submitted = true;
      submitScore(game.mode, game.score, game.correct);
    }
    if (game.mode === 'versus') {
      broadcast('finished', {
        playerId: playerId(), name: playerName(),
        score: game.score, correct: game.correct
      });
      if (game.rival.finished) { renderResult(); return; }
      show(
        '<div class="arena-card">' +
        headerRow('Partida terminada', 'Esperando a tu rival…') +
        '<div class="arena-body"><div class="arena-big-score">' + game.score + ' puntos</div>' +
        '<p class="arena-sub">Acertaste ' + game.correct + ' de ' + WORDS_PER_MATCH + ' palabras.</p>' +
        '<p class="arena-note">Tu rival todavía está jugando. Si tarda más de un minuto, verás el resultado con lo que lleva.</p>' +
        '<div class="arena-actions"><button type="button" class="arena-btn" data-arena="salir-sala">Salir de la sala</button></div>' +
        '</div></div>'
      );
      clearRivalTimer();
      rivalFinishTimer = setTimeout(function () {
        if (game && game.finished && !game.rival.finished) renderResult();
      }, RIVAL_TIMEOUT_MS);
    } else if (game.mode === 'grupal') {
      broadcast('finished', {
        playerId: playerId(), name: playerName(),
        score: game.score, correct: game.correct
      });
      if (todosTerminaronGrupal()) { renderResult(); return; }
      renderEsperaGrupal();
      clearRivalTimer();
      rivalFinishTimer = setTimeout(function () {
        if (game && game.finished) renderResult();
      }, RIVAL_TIMEOUT_MS);
    } else {
      renderResult();
    }
  }
  function renderResult() {
    clearRivalTimer();
    if (!game) { renderHome(); return; }
    var esVersus = game.mode === 'versus';
    var esGrupal = game.mode === 'grupal';
    var rival = game.rival;
    var titulo, detalle, tablaGrupal = '';
    if (!esVersus && !esGrupal) {
      titulo = '¡Partida terminada!';
      detalle = 'Hiciste <strong>' + game.score + '</strong> puntos y acertaste <strong>' + game.correct + ' de ' + WORDS_PER_MATCH + '</strong> palabras.';
    } else if (esGrupal) {
      var rank = rankingGrupal();
      var miPos = 1;
      rank.forEach(function (p, i) { if (p.yo) miPos = i + 1; });
      titulo = miPos === 1 ? '¡Ganaste la sala grupal!' : 'Puesto ' + miPos + ' de ' + rank.length;
      detalle = 'Hiciste <strong>' + game.score + '</strong> puntos (' + game.correct + '/' + WORDS_PER_MATCH + ').';
      tablaGrupal = '<ol class="arena-board">' + rank.map(function (p, i) {
        return '<li class="arena-board-row' + (p.yo ? ' arena-board-yo' : '') + '"><span class="arena-board-pos">' + (i + 1) + '</span>' +
          '<span class="arena-board-name">' + esc(p.name) + (p.yo ? ' (tú)' : '') + '</span>' +
          '<span class="arena-board-pts">' + p.score + ' pts</span>' +
          '<span class="arena-board-sub">' + p.correct + '/' + WORDS_PER_MATCH + '</span></li>';
      }).join('') + '</ol>';
    } else if (rival.finished) {
      if (game.score > rival.score) { titulo = '¡Ganaste el versus!'; }
      else if (game.score < rival.score) { titulo = 'Ganó ' + rival.name; }
      else if (game.correct > rival.correct) { titulo = '¡Ganaste el versus!'; }
      else if (game.correct < rival.correct) { titulo = 'Ganó ' + rival.name; }
      else { titulo = '¡Empate!'; }
      detalle = 'Tú: <strong>' + game.score + '</strong> puntos (' + game.correct + '/' + WORDS_PER_MATCH + ') · ' +
        esc(rival.name) + ': <strong>' + rival.score + '</strong> puntos (' + rival.correct + '/' + WORDS_PER_MATCH + ')';
    } else {
      titulo = 'Ganaste por abandono';
      detalle = 'Tu rival no terminó la partida. Tú: <strong>' + game.score + '</strong> puntos (' + game.correct + '/' + WORDS_PER_MATCH + ').';
    }
    show(
      '<div class="arena-card">' +
      headerRow(titulo, esVersus ? 'Versus · sala ' + (room ? esc(room.code) : '') : (esGrupal ? 'Sala grupal · ' + (room ? esc(room.code) : '') : 'Arena en solitario')) +
      '<div class="arena-body"><div class="arena-big-score">' + game.score + ' puntos</div>' +
      '<p class="arena-sub">' + detalle + '</p>' +
      tablaGrupal +
      '<div class="arena-actions">' +
      ((esVersus || esGrupal) && room && room.isHost ? '<button type="button" class="arena-btn arena-btn-primary" data-arena="revancha">Revancha</button>' : '') +
      ((esVersus || esGrupal) ? '<button type="button" class="arena-btn" data-arena="salir-sala">Salir de la sala</button>' : '') +
      '<button type="button" class="arena-btn arena-btn-primary" data-arena="solo">Jugar de nuevo</button>' +
      '<button type="button" class="arena-btn" data-arena="leaderboard">Tabla de posiciones</button>' +
      '<button type="button" class="arena-btn" data-arena="volver">Volver a la portada</button>' +
      '</div></div></div>'
    );
  }

  /* ================= Leaderboard ================= */
  async function renderLeaderboard() {
    show(
      '<div class="arena-card">' +
      headerRow('Tabla de posiciones', 'Los mejores puntajes de la Arena') +
      '<div class="arena-body"><p class="arena-sub">Cargando…</p></div></div>'
    );
    var rows = await fetchLeaderboard();
    var body;
    if (rows === null) {
      body = '<p class="arena-sub">No se pudo cargar la tabla de posiciones. Revisa la conexión e inténtalo de nuevo.</p>';
    } else if (!rows.length) {
      body = '<p class="arena-sub">Aún no hay puntajes. ¡Sé la primera persona en jugar!</p>';
    } else {
      body = '<ol class="arena-board">' + rows.map(function (r, i) {
        var yo = r.player_id === playerId() ? ' arena-board-yo' : '';
        return '<li class="arena-board-row' + yo + '"><span class="arena-board-pos">' + (i + 1) + '</span>' +
          '<span class="arena-board-name">' + esc(r.player_name) + '</span>' +
          '<span class="arena-board-pts">' + r.points + ' pts</span>' +
          '<span class="arena-board-sub">' + r.correct + '/' + WORDS_PER_MATCH + ' aciertos</span></li>';
      }).join('') + '</ol>';
    }
    show(
      '<div class="arena-card">' +
      headerRow('Tabla de posiciones', 'Los mejores puntajes de la Arena') +
      '<div class="arena-body">' + body +
      '<div class="arena-actions"><button type="button" class="arena-btn" data-arena="leaderboard">Actualizar</button>' +
      '<button type="button" class="arena-btn arena-btn-primary" data-arena="solo">Jugar</button>' +
      '<button type="button" class="arena-btn" data-arena="menu">Volver al menú</button></div>' +
      '</div></div>'
    );
  }

  /* ================= Versus: salas ================= */
  function newRoomCode() {
    var c = '';
    for (var i = 0; i < 4; i++) c += ROOM_ALPHABET[Math.floor(Math.random() * ROOM_ALPHABET.length)];
    return c;
  }
  function channelName(code) { return 'arena-room-' + code; }
  function broadcast(type, payload) {
    if (!room || !room.channel) return;
    try { room.channel.send({ type: 'broadcast', event: type, payload: payload || {} }); } catch (e) { /* sin canal */ }
  }
  function leaveRoom() {
    if (room && room.channel) {
      try { room.channel.unsubscribe(); } catch (e) { /* noop */ }
    }
    room = null;
  }
  function presenceList() {
    if (!room || !room.channel) return [];
    try {
      var state = room.channel.presenceState();
      var out = [];
      Object.keys(state).forEach(function (k) {
        state[k].forEach(function (p) { out.push(p); });
      });
      return out;
    } catch (e) { return []; }
  }
  function rivalFromPresence() {
    var list = presenceList().filter(function (p) { return p.playerId && p.playerId !== playerId(); });
    return list.length ? list[0] : null;
  }
  function otrosJugadores() {
    return presenceList()
      .filter(function (pl) { return pl.playerId && pl.playerId !== playerId(); })
      .map(function (pl) { return { playerId: pl.playerId, name: pl.name || '' }; });
  }
  function renderLobbyGrupal() {
    var jugadores = presenceList();
    var host = null;
    var otros = [];
    jugadores.forEach(function (pl) {
      if (!pl.playerId) return;
      if (pl.isHost) host = pl;
      else otros.push(pl);
    });
    var lista = [];
    if (host) lista.push(host);
    otros.forEach(function (pl) { lista.push(pl); });
    if (!lista.length) lista.push({ playerId: playerId(), name: playerName() || 'Editor/a', isHost: true });
    var total = lista.length;
    var puedeIniciar = room.isHost && total >= 2;
    show(
      '<div class="arena-card">' +
      headerRow('Sala grupal', room.isHost ? 'Comparte el código con tu clase' : 'Te uniste a la sala') +
      '<div class="arena-body">' +
      '<div class="arena-code">' + esc(room.code) + '</div>' +
      '<p class="arena-sub">Código de sala · compártelo en voz alta o muéstralo en pantalla</p>' +
      '<p class="arena-sub">' + total + ' jugador' + (total === 1 ? '' : 'es') + ' en la sala</p>' +
      '<ul class="arena-players-list">' + lista.map(function (pl) {
        var esYo = pl.playerId === playerId();
        return '<li>' + esc(pl.name || 'Editor/a') + (pl.isHost ? ' · Anfitrión' : '') + (esYo ? ' · Tú' : '') + '</li>';
      }).join('') + '</ul>' +
      '<p class="arena-error" id="arena-error" hidden></p>' +
      '<div class="arena-actions">' +
      (room.isHost
        ? '<button type="button" class="arena-btn arena-btn-primary" data-arena="iniciar-sala" ' + (puedeIniciar ? '' : 'disabled') + '>¡A jugar!</button>'
        : '<button type="button" class="arena-btn" disabled>Esperando a que el anfitrión inicie…</button>') +
      '<button type="button" class="arena-btn" data-arena="salir-sala">Salir de la sala</button>' +
      '</div>' +
      '<p class="arena-note">Todos jugarán las mismas 10 palabras, cada uno a su ritmo. Gana quien sume más puntos.</p>' +
      '</div></div>'
    );
  }
  function renderLobby() {
    if (!room) { renderHome(); return; }
    if (room.kind === 'grupal') { renderLobbyGrupal(); return; }
    var rival = rivalFromPresence();
    var rivalName = rival ? rival.name : null;
    /* Nombres del lobby: el anfitrion es quien creo la sala (yo si soy
       anfitrion, el otro jugador si soy invitado); el rival es el otro
       jugador. Antes, el invitado veia su propio nombre (o nada) como
       anfitrion y el nombre del anfitrion como rival. */
    var nombreAnfitrion = room.isHost ? room.hostName : (rivalName || 'Esperando…');
    var nombreRival = room.isHost ? rivalName : playerName();
    show(
      '<div class="arena-card">' +
      headerRow('Sala versus', room.isHost ? 'Comparte el código con tu rival' : 'Te uniste a la sala') +
      '<div class="arena-body">' +
      '<div class="arena-code">' + esc(room.code) + '</div>' +
      '<p class="arena-sub">Código de sala · compártelo en voz alta o muéstralo en pantalla</p>' +
      '<div class="arena-players">' +
      '<div class="arena-player"><span class="arena-player-tag">Anfitrión</span><strong>' + esc(nombreAnfitrion) + '</strong></div>' +
      '<div class="arena-vs-mid">VS</div>' +
      '<div class="arena-player">' + (nombreRival
        ? '<span class="arena-player-tag">Rival</span><strong>' + esc(nombreRival) + '</strong>'
        : '<span class="arena-player-tag">Rival</span><strong class="arena-wait">Esperando rival…</strong>') + '</div>' +
      '</div>' +
      '<p class="arena-error" id="arena-error" hidden></p>' +
      '<div class="arena-actions">' +
      (room.isHost
        ? '<button type="button" class="arena-btn arena-btn-primary" data-arena="iniciar-sala" ' + (rivalName ? '' : 'disabled') + '>¡A jugar!</button>'
        : '<button type="button" class="arena-btn" disabled>' + (rivalName ? 'Esperando a que el anfitrión inicie…' : 'Esperando rival…') + '</button>') +
      '<button type="button" class="arena-btn" data-arena="salir-sala">Salir de la sala</button>' +
      '</div>' +
      '<p class="arena-note">Los dos jugarán las mismas 10 palabras, cada uno a su ritmo. Gana quien sume más puntos.</p>' +
      '</div></div>'
    );
  }
  function setupChannel(code, isHost, hostName, kind) {
    var client = getSB();
    if (!client) return null;
    var channel = client.channel(channelName(code), {
      config: { broadcast: { self: true }, presence: { key: playerId() } }
    });
    room = { code: code, channel: channel, isHost: isHost, hostName: hostName, kind: kind || 'versus' };
    channel.on('broadcast', { event: 'start' }, function (msg) {
      var p = msg.payload || {};
      if (p.seed == null) return;
      var mode = p.mode || 'versus';
      startGame(mode, { seed: p.seed, players: otrosJugadores() });
    });
    channel.on('broadcast', { event: 'score' }, function (msg) {
      var p = msg.payload || {};
      if (!p || p.playerId === playerId()) return;
      if (!game || game.mode === 'solo' || game.finished) return;
      var rv = game.rivals[p.playerId] || (game.rivals[p.playerId] = { name: '', score: 0, answered: 0, correct: 0, finished: false });
      rv.name = p.name || rv.name;
      rv.score = p.score || 0;
      rv.answered = p.answered || 0;
      rv.correct = p.correct || 0;
      if (game.mode === 'versus') {
        game.rival.name = rv.name;
        game.rival.score = rv.score;
        game.rival.answered = rv.answered;
        game.rival.correct = rv.correct;
      }
      refreshScoreboard();
    });
    channel.on('broadcast', { event: 'finished' }, function (msg) {
      var p = msg.payload || {};
      if (!p || p.playerId === playerId()) return;
      if (!game) return;
      var rv = game.rivals[p.playerId] || (game.rivals[p.playerId] = { name: '', score: 0, answered: 0, correct: 0, finished: false });
      rv.name = p.name || rv.name;
      rv.score = p.score || 0;
      rv.correct = p.correct || 0;
      rv.finished = true;
      if (game.mode === 'versus') {
        game.rival.name = rv.name;
        game.rival.score = rv.score;
        game.rival.correct = rv.correct;
        game.rival.finished = true;
        if (game.finished) renderResult();
      } else if (game.mode === 'grupal') {
        if (game.finished) {
          if (todosTerminaronGrupal()) renderResult();
          else renderEsperaGrupal();
        }
        refreshScoreboard();
      }
    });
    channel.on('broadcast', { event: 'rematch' }, function (msg) {
      var p = msg.payload || {};
      if (p.seed == null) return;
      var mode = p.mode || 'versus';
      startGame(mode, { seed: p.seed, players: otrosJugadores() });
    });
    channel.on('presence', { event: 'sync' }, function () {
      var rival = rivalFromPresence();
      if (room) room.guestName = rival ? rival.name : '';
      /* Si soy invitado, el tipo de sala viene del anfitrión (Presence). */
      if (room && !room.isHost) {
        var hostPres = null;
        presenceList().forEach(function (pl) { if (pl.isHost) hostPres = pl; });
        if (hostPres && hostPres.kind) room.kind = hostPres.kind;
      }
      /* En el lobby, refrescar al entrar/salir un jugador. */
      if (!game || game.finished) {
        if (root && $('.arena-code', root)) renderLobby();
      }
      /* Rival se fue a mitad de partida 1v1: resolver como abandono. */
      if (game && game.mode === 'versus' && !game.finished && !rival) {
        finishGame();
      }
      /* En grupal, quien se va sin terminar deja de contar para el resultado.
         Quien ya terminó se queda en el ranking aunque su presencia parpadee. */
      if (game && game.mode === 'grupal') {
        var presentes = presenceList().map(function (pl) { return pl.playerId; });
        game.expected = game.expected.filter(function (pid) {
          var rv = game.rivals[pid];
          return presentes.indexOf(pid) !== -1 || (rv && rv.finished);
        });
        Object.keys(game.rivals).forEach(function (pid) {
          var rv2 = game.rivals[pid];
          if (presentes.indexOf(pid) === -1 && !rv2.finished) delete game.rivals[pid];
        });
        if (game.finished && todosTerminaronGrupal()) renderResult();
      }
    });
    channel.subscribe(function (status) {
      if (status === 'SUBSCRIBED') {
        try { channel.track({ playerId: playerId(), name: playerName() || 'Editor/a', isHost: !!isHost, kind: room.kind || 'versus' }); } catch (e) { /* noop */ } 
      }
    });
    return channel;
  }
  function showError(msg) {
    var e = $('#arena-error', root);
    if (e) { e.textContent = msg; e.hidden = false; }
  }
  function ensureName() {
    var n = playerName();
    var input = $('#arena-nombre', root);
    if (input && input.value.trim()) { n = input.value.trim(); setPlayerName(n); }
    if (!n) {
      showError('Escribe tu nombre para jugar.');
      var inp = $('#arena-nombre', root);
      if (inp) inp.focus();
      return '';
    }
    return n;
  }
  async function createRoom() {
    var name = ensureName();
    if (!name) return;
    if (!sbOnline()) { showError('Sin conexión a Supabase: el versus necesita conexión.'); return; }
    var code = newRoomCode();
    setupChannel(code, true, name, 'versus');
    renderLobby();
  }
  async function createGroupRoom() {
    var name = ensureName();
    if (!name) return;
    if (!sbOnline()) { showError('Sin conexión a Supabase: la sala grupal necesita conexión.'); return; }
    var code = newRoomCode();
    setupChannel(code, true, name, 'grupal');
    renderLobby();
  }
  async function joinRoom() {
    var name = ensureName();
    if (!name) return;
    if (!sbOnline()) { showError('Sin conexión a Supabase: el versus necesita conexión.'); return; }
    var input = $('#arena-codigo', root);
    var code = (input ? input.value : '').trim().toUpperCase();
    if (!/^[A-Z0-9]{4}$/.test(code)) { showError('El código tiene 4 caracteres (letras y números).'); return; }
    setupChannel(code, false, '');
    /* Esperar un momento a que Presence sincronice para saber si hay anfitrión. */
    renderLobby();
    setTimeout(function () {
      if (!room) return;
      var list = presenceList();
      var hayOtro = list.some(function (p) { return p.playerId && p.playerId !== playerId(); });
      if (!hayOtro) {
        showError('No hay nadie en la sala ' + code + '. Revisa el código o pide al anfitrión que cree la sala de nuevo.');
      }
    }, 2500);
  }
  function startRoom() {
    if (!room || !room.isHost) return;
    var seed = Math.floor(Math.random() * 1e9);
    var mode = room.kind || 'versus';
    broadcast('start', { seed: seed, mode: mode });
    startGame(mode, { seed: seed, players: otrosJugadores() });
  }
  function rematch() {
    if (!room || !room.isHost) return;
    var seed = Math.floor(Math.random() * 1e9);
    var mode = room.kind || 'versus';
    broadcast('rematch', { seed: seed, mode: mode });
    startGame(mode, { seed: seed, players: otrosJugadores() });
  }

  /* ================= Entrada / salida ================= */
  function openArena() {
    ensureRoot();
    renderHome();
  }
  function closeArena() {
    resetGame();
    clearRivalTimer();
    leaveRoom();
    hide();
  }

  /* ================= Eventos ================= */
  function onRootClick(ev) {
    var t = ev.target.closest('[data-arena], .arena-opt');
    if (!t) return;
    if (t.classList.contains('arena-opt')) {
      answer(t.getAttribute('data-clase'));
      return;
    }
    var acc = t.getAttribute('data-arena');
    if (acc === 'volver') { closeArena(); }
    else if (acc === 'cambiar-nombre') {
      editandoNombre = true;
      renderHome();
      var inp = $('#arena-nombre', root);
      if (inp) { inp.focus(); inp.select(); }
    }
    else if (acc === 'guardar-nombre') {
      var inp2 = $('#arena-nombre', root);
      var nuevo = inp2 ? inp2.value.trim() : '';
      if (nuevo) { setPlayerName(nuevo); editandoNombre = false; renderHome(); }
      else if (inp2) { inp2.focus(); }
    }
    else if (acc === 'cancelar-nombre') {
      editandoNombre = false;
      renderHome();
    }
    else if (acc === 'menu') {
      leaveRoom(); resetGame(); clearRivalTimer(); editandoNombre = false; renderHome();
    }
    else if (acc === 'solo') {
      var n = ensureName();
      if (!n && !playerName()) return;
      startGame('solo', {});
    }
    else if (acc === 'crear-sala') { createRoom(); }
    else if (acc === 'crear-grupo') { createGroupRoom(); }
    else if (acc === 'unirse-sala') { joinRoom(); }
    else if (acc === 'iniciar-sala') { startRoom(); }
    else if (acc === 'revancha') { rematch(); }
    else if (acc === 'salir-sala') { leaveRoom(); resetGame(); clearRivalTimer(); renderHome(); }
    else if (acc === 'leaderboard') { renderLeaderboard(); }
  }
  function onRootKey(ev) {
    if (ev.key === 'Enter' && ev.target && ev.target.id === 'arena-codigo') { joinRoom(); }
  }
  function wire() {
    ensureRoot();
    root.addEventListener('click', onRootClick);
    root.addEventListener('keydown', onRootKey);
    var btn = document.getElementById('arena-open');
    if (btn) btn.addEventListener('click', openArena);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wire);
  } else {
    wire();
  }

  window.Arena = {
    abrir: openArena,
    cerrar: closeArena,
    _test: {
      pickWords: pickWords,
      puntosPorAcierto: puntosPorAcierto,
      parseEntry: parseEntry,
      getBank: getBank,
      newRoomCode: newRoomCode
    }
  };
})();
