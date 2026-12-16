/* 486 国际象棋引擎：纯逻辑，无 DOM。浏览器里挂在全局，Node 里可 require。 */
(function (global) {
  const BACK_RANK = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];

  function initialBoard() {
    const b = [];
    for (let y = 0; y < 8; y++) {
      const row = new Array(8).fill(null);
      if (y === 0 || y === 7) {
        const c = y === 0 ? 'b' : 'w';
        for (let x = 0; x < 8; x++) row[x] = c + BACK_RANK[x];
      } else if (y === 1 || y === 6) {
        const c = y === 1 ? 'b' : 'w';
        for (let x = 0; x < 8; x++) row[x] = c + 'P';
      }
      b.push(row);
    }
    return b;
  }

  function cloneBoard(b) { return b.map(r => r.slice()); }
  function newGame() {
    return {
      board: initialBoard(),
      turn: 'w',
      castling: { wK: true, wQ: true, bK: true, bQ: true },
      ep: null,
      half: 0,
      full: 1,
    };
  }
  function inside(x, y) { return x >= 0 && x < 8 && y >= 0 && y < 8; }
  function colorOf(p) { return p ? p[0] : null; }
  function typeOf(p) { return p ? p[1] : null; }
  function other(c) { return c === 'w' ? 'b' : 'w'; }

  function findKing(board, color) {
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++)
        if (board[y][x] === color + 'K') return [x, y];
    return null;
  }

  const N_OFF = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  const K_OFF = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const B_DIR = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const R_DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  function isAttacked(board, x, y, by) {
    // 兵
    const py = by === 'w' ? y + 1 : y - 1;
    if (inside(x - 1, py) && board[py][x - 1] === by + 'P') return true;
    if (inside(x + 1, py) && board[py][x + 1] === by + 'P') return true;
    // 马
    for (const [dx, dy] of N_OFF) {
      const nx = x + dx, ny = y + dy;
      if (inside(nx, ny) && board[ny][nx] === by + 'N') return true;
    }
    // 王
    for (const [dx, dy] of K_OFF) {
      const nx = x + dx, ny = y + dy;
      if (inside(nx, ny) && board[ny][nx] === by + 'K') return true;
    }
    // 斜线
    for (const [dx, dy] of B_DIR) {
      let nx = x + dx, ny = y + dy;
      while (inside(nx, ny)) {
        const p = board[ny][nx];
        if (p) {
          if (colorOf(p) === by && (typeOf(p) === 'B' || typeOf(p) === 'Q')) return true;
          break;
        }
        nx += dx; ny += dy;
      }
    }
    // 直线
    for (const [dx, dy] of R_DIR) {
      let nx = x + dx, ny = y + dy;
      while (inside(nx, ny)) {
        const p = board[ny][nx];
        if (p) {
          if (colorOf(p) === by && (typeOf(p) === 'R' || typeOf(p) === 'Q')) return true;
          break;
        }
        nx += dx; ny += dy;
      }
    }
    return false;
  }

  function inCheck(board, color) {
    const k = findKing(board, color);
    if (!k) return false;
    return isAttacked(board, k[0], k[1], other(color));
  }

  function pseudoMoves(st, color) {
    const { board, castling, ep } = st;
    const out = [];
    const add = (fx, fy, tx, ty, extra) => {
      const m = { from: [fx, fy], to: [tx, ty] };
      if (extra) Object.assign(m, extra);
      out.push(m);
    };

    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const p = board[y][x];
        if (!p || colorOf(p) !== color) continue;
        const t = typeOf(p);

        if (t === 'P') {
          const dir = color === 'w' ? -1 : 1;
          const start = color === 'w' ? 6 : 1;
          const promoRank = color === 'w' ? 0 : 7;
          const oneY = y + dir;
          if (inside(x, oneY) && !board[oneY][x]) {
            if (oneY === promoRank) {
              for (const pr of ['Q', 'R', 'B', 'N']) add(x, y, x, oneY, { promo: pr });
            } else {
              add(x, y, x, oneY);
              const twoY = y + dir * 2;
              if (y === start && inside(x, twoY) && !board[twoY][x]) add(x, y, x, twoY);
            }
          }
          for (const dx of [-1, 1]) {
            const cx = x + dx, cy = y + dir;
            if (!inside(cx, cy)) continue;
            const target = board[cy][cx];
            if (target && colorOf(target) !== color) {
              if (cy === promoRank) {
                for (const pr of ['Q', 'R', 'B', 'N']) add(x, y, cx, cy, { promo: pr });
              } else {
                add(x, y, cx, cy);
              }
            } else if (!target && ep && ep[0] === cx && ep[1] === cy) {
              add(x, y, cx, cy, { ep: true });
            }
          }
        } else if (t === 'N') {
          for (const [dx, dy] of N_OFF) {
            const nx = x + dx, ny = y + dy;
            if (!inside(nx, ny)) continue;
            const tg = board[ny][nx];
            if (!tg || colorOf(tg) !== color) add(x, y, nx, ny);
          }
        } else if (t === 'B' || t === 'R' || t === 'Q') {
          const dirs = t === 'B' ? B_DIR : t === 'R' ? R_DIR : B_DIR.concat(R_DIR);
          for (const [dx, dy] of dirs) {
            let nx = x + dx, ny = y + dy;
            while (inside(nx, ny)) {
              const tg = board[ny][nx];
              if (tg) {
                if (colorOf(tg) !== color) add(x, y, nx, ny);
                break;
              }
              add(x, y, nx, ny);
              nx += dx; ny += dy;
            }
          }
        } else if (t === 'K') {
          for (const [dx, dy] of K_OFF) {
            const nx = x + dx, ny = y + dy;
            if (!inside(nx, ny)) continue;
            const tg = board[ny][nx];
            if (!tg || colorOf(tg) !== color) add(x, y, nx, ny);
          }
          // 王车易位
          const homeY = color === 'w' ? 7 : 0;
          if (y === homeY && x === 4 && board[homeY][4] === color + 'K') {
            const opp = other(color);
            const kRight = color === 'w' ? castling.wK : castling.bK;
            const qRight = color === 'w' ? castling.wQ : castling.bQ;
            if (kRight && board[homeY][7] === color + 'R' && !board[homeY][5] && !board[homeY][6]
              && !isAttacked(board, 4, homeY, opp) && !isAttacked(board, 5, homeY, opp) && !isAttacked(board, 6, homeY, opp)) {
              add(4, homeY, 6, homeY, { castle: 'K' });
            }
            if (qRight && board[homeY][0] === color + 'R' && !board[homeY][1] && !board[homeY][2] && !board[homeY][3]
              && !isAttacked(board, 4, homeY, opp) && !isAttacked(board, 3, homeY, opp) && !isAttacked(board, 2, homeY, opp)) {
              add(4, homeY, 2, homeY, { castle: 'Q' });
            }
          }
        }
      }
    }
    return out;
  }

  function applyMove(st, mv) {
    const board = cloneBoard(st.board);
    const [fx, fy] = mv.from;
    const [tx, ty] = mv.to;
    const p = board[fy][fx];
    const color = colorOf(p);
    const type = typeOf(p);
    let captured = board[ty][tx];
    board[fy][fx] = null;

    // 吃过路兵
    if (type === 'P' && mv.ep) {
      captured = board[fy][tx];
      board[fy][tx] = null;
    }

    // 升变
    let placed = p;
    if (type === 'P' && mv.promo) placed = color + mv.promo;
    board[ty][tx] = placed;

    // 易位：挪车
    if (type === 'K' && mv.castle) {
      if (mv.castle === 'K') { board[fy][5] = board[fy][7]; board[fy][7] = null; }
      else { board[fy][3] = board[fy][0]; board[fy][0] = null; }
    }

    // 易位权利
    const c = { ...st.castling };
    if (type === 'K') {
      if (color === 'w') { c.wK = false; c.wQ = false; }
      else { c.bK = false; c.bQ = false; }
    }
    if (type === 'R') {
      if (color === 'w' && fy === 7) { if (fx === 7) c.wK = false; if (fx === 0) c.wQ = false; }
      if (color === 'b' && fy === 0) { if (fx === 7) c.bK = false; if (fx === 0) c.bQ = false; }
    }
    if (captured && typeOf(captured) === 'R') {
      if (captured[0] === 'w' && ty === 7) { if (tx === 7) c.wK = false; if (tx === 0) c.wQ = false; }
      if (captured[0] === 'b' && ty === 0) { if (tx === 7) c.bK = false; if (tx === 0) c.bQ = false; }
    }

    // 过路兵格：只在对方有兵真的能吃过路时才记，避免重复局面判定被误伤
    let ep = null;
    if (type === 'P' && Math.abs(ty - fy) === 2) {
      const enemy = other(st.turn);
      const adj = (x, y) => inside(x, y) && board[y][x] === enemy + 'P';
      if (adj(fx - 1, ty) || adj(fx + 1, ty)) ep = [fx, (fy + ty) / 2];
    }

    return {
      board,
      turn: other(st.turn),
      castling: c,
      ep,
      half: (type === 'P' || captured) ? 0 : st.half + 1,
      full: st.turn === 'b' ? st.full + 1 : st.full,
    };
  }

  function legalMoves(st, color) {
    const c = color || st.turn;
    const res = [];
    for (const mv of pseudoMoves(st, c)) {
      const ns = applyMove(st, mv);
      if (!inCheck(ns.board, c)) res.push(mv);
    }
    return res;
  }

  function nonKingPieces(board, color) {
    const out = [];
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) {
        const p = board[y][x];
        if (p && colorOf(p) === color && typeOf(p) !== 'K') out.push({ type: typeOf(p), x, y });
      }
    return out;
  }

  function onlyKing(board, color) {
    return nonKingPieces(board, color).length === 0;
  }

  // 是否还有可能将死对方（足够子力）
  function hasMatingMaterial(board, color) {
    const ps = nonKingPieces(board, color);
    if (!ps.length) return false;
    if (ps.some(p => p.type === 'Q' || p.type === 'R' || p.type === 'P')) return true;
    const minors = ps.filter(p => p.type === 'B' || p.type === 'N');
    return minors.length >= 2;
  }

  function insufficientMaterial(board) {
    const pieces = [];
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) {
        const p = board[y][x];
        if (p && typeOf(p) !== 'K') pieces.push({ type: typeOf(p), color: colorOf(p), x, y });
      }
    if (pieces.length === 0) return true; // 王对王
    if (pieces.length === 1 && (pieces[0].type === 'B' || pieces[0].type === 'N')) return true; // 王+单轻子对王
    if (pieces.length === 2 && pieces[0].type === 'B' && pieces[1].type === 'B'
      && pieces[0].color !== pieces[1].color
      && (pieces[0].x + pieces[0].y) % 2 === (pieces[1].x + pieces[1].y) % 2) {
      return true; // 双王各带一只同色格象
    }
    return false;
  }

  function positionKey(st) {
    const rows = st.board.map(r => r.map(p => p || '.').join('')).join('/');
    const c = st.castling ? [st.castling.wK ? 'K' : '', st.castling.wQ ? 'Q' : '', st.castling.bK ? 'k' : '', st.castling.bQ ? 'q' : ''].join('') : '-';
    const ep = st.ep ? st.ep.join(',') : '-';
    return rows + '|' + st.turn + '|' + c + '|' + ep;
  }

  function status(st) {
    const moves = legalMoves(st, st.turn);
    if (moves.length === 0) {
      return inCheck(st.board, st.turn) ? 'checkmate' : 'stalemate';
    }
    if (insufficientMaterial(st.board)) return 'draw';
    if (st.half >= 100) return 'fifty';
    // 孤王判负：一方只剩王、另一方有足够将死子力
    const opp = other(st.turn);
    if (onlyKing(st.board, st.turn) && hasMatingMaterial(st.board, opp)) return 'loneking';
    return 'playing';
  }

  // ---------- 评估 ----------
  const VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
  const POS = {
    P: [0, 0, 0, 0, 0, 0, 0, 0,
      50, 50, 50, 50, 50, 50, 50, 50,
      10, 10, 20, 30, 30, 20, 10, 10,
      5, 5, 10, 25, 25, 10, 5, 5,
      0, 0, 0, 20, 20, 0, 0, 0,
      5, -5, -10, 0, 0, -10, -5, 5,
      5, 10, 10, -20, -20, 10, 10, 5,
      0, 0, 0, 0, 0, 0, 0, 0],
    N: [-50, -40, -30, -30, -30, -30, -40, -50,
      -40, -20, 0, 0, 0, 0, -20, -40,
      -30, 0, 10, 15, 15, 10, 0, -30,
      -30, 5, 15, 20, 20, 15, 5, -30,
      -30, 0, 15, 20, 20, 15, 0, -30,
      -30, 5, 10, 15, 15, 10, 5, -30,
      -40, -20, 0, 5, 5, 0, -20, -40,
      -50, -40, -30, -30, -30, -30, -40, -50],
    B: [-20, -10, -10, -10, -10, -10, -10, -20,
      -10, 0, 0, 0, 0, 0, 0, -10,
      -10, 0, 5, 10, 10, 5, 0, -10,
      -10, 5, 5, 10, 10, 5, 5, -10,
      -10, 0, 10, 10, 10, 10, 0, -10,
      -10, 10, 10, 10, 10, 10, 10, -10,
      -10, 5, 0, 0, 0, 0, 5, -10,
      -20, -10, -10, -10, -10, -10, -10, -20],
    R: [0, 0, 0, 0, 0, 0, 0, 0,
      5, 10, 10, 10, 10, 10, 10, 5,
      -5, 0, 0, 0, 0, 0, 0, -5,
      -5, 0, 0, 0, 0, 0, 0, -5,
      -5, 0, 0, 0, 0, 0, 0, -5,
      -5, 0, 0, 0, 0, 0, 0, -5,
      -5, 0, 0, 0, 0, 0, 0, -5,
      0, 0, 0, 5, 5, 0, 0, 0],
    Q: [-20, -10, -10, -5, -5, -10, -10, -20,
      -10, 0, 0, 0, 0, 0, 0, -10,
      -10, 0, 5, 5, 5, 5, 0, -10,
      -5, 0, 5, 5, 5, 5, 0, -5,
      0, 0, 5, 5, 5, 5, 0, -5,
      -10, 5, 5, 5, 5, 5, 0, -10,
      -10, 0, 5, 0, 0, 0, 0, -10,
      -20, -10, -10, -5, -5, -10, -10, -20],
    K: [-30, -40, -40, -50, -50, -40, -40, -30,
      -30, -40, -40, -50, -50, -40, -40, -30,
      -30, -40, -40, -50, -50, -40, -40, -30,
      -30, -40, -40, -50, -50, -40, -40, -30,
      -20, -30, -30, -40, -40, -30, -30, -20,
      -10, -20, -20, -20, -20, -20, -20, -10,
      20, 20, 0, 0, 0, 0, 20, 20,
      20, 30, 10, 0, 0, 10, 30, 20],
  };

  function evalWhite(st, w) {
    const mat = w && w.mat != null ? w.mat : 1;
    const pos = w && w.pos != null ? w.pos : 1;
    let s = 0;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const p = st.board[y][x];
        if (!p) continue;
        const t = typeOf(p);
        const sign = colorOf(p) === 'w' ? 1 : -1;
        const idx = colorOf(p) === 'w' ? y * 8 + x : (7 - y) * 8 + x;
        s += sign * (VAL[t] * mat + POS[t][idx] * pos * 0.1);
      }
    }
    return s;
  }

  function evalSide(st, w) { return st.turn === 'w' ? evalWhite(st, w) : -evalWhite(st, w); }

  function isCaptureLike(mv, board) {
    const [tx, ty] = mv.to;
    return !!board[ty][tx] || !!mv.ep || !!mv.promo;
  }
  function moveScore(mv, board) {
    let s = 0;
    const [tx, ty] = mv.to, [fx, fy] = mv.from;
    if (board[ty][tx]) s += VAL[typeOf(board[ty][tx])] * 10 - VAL[typeOf(board[fy][fx])];
    if (mv.promo) s += 800;
    return s;
  }

  function orderMoves(moves, board) {
    return moves.slice().sort((a, b) => moveScore(b, board) - moveScore(a, board));
  }

  const MATE = 100000;

  function quiesce(st, alpha, beta, ply, w) {
    if (ply >= 4) return evalSide(st, w);
    const stand = evalSide(st, w);
    if (stand >= beta) return beta;
    if (stand > alpha) alpha = stand;
    const moves = legalMoves(st, st.turn).filter(m => isCaptureLike(m, st.board));
    if (!moves.length) return alpha;
    for (const mv of orderMoves(moves, st.board)) {
      const val = -quiesce(applyMove(st, mv), -beta, -alpha, ply + 1, w);
      if (val >= beta) return beta;
      if (val > alpha) alpha = val;
    }
    return alpha;
  }

  function negamax(st, depth, alpha, beta, ply, w) {
    const moves = legalMoves(st, st.turn);
    if (!moves.length) {
      return inCheck(st.board, st.turn) ? -(MATE - ply) : 0;
    }
    if (depth <= 0) {
      return quiesce(st, alpha, beta, 0, w);
    }
    for (const mv of orderMoves(moves, st.board)) {
      const val = -negamax(applyMove(st, mv), depth - 1, -beta, -alpha, ply + 1, w);
      if (val >= beta) return beta;
      if (val > alpha) alpha = val;
    }
    return alpha;
  }

  /**
   * 选一步棋。返回 { move, score }。
   * level: 1 轻 / 2 中 / 3 认真；随机性用来让开局不死板。
   */
  function chooseMove(st, w, level) {
    const depth = level || 2;
    const moves = orderMoves(legalMoves(st, st.turn), st.board);
    if (!moves.length) return { move: null, score: 0 };
    let alpha = -Infinity, best = [], bestScore = -Infinity;
    const jitter = 12;
    for (const mv of moves) {
      const ns = applyMove(st, mv);
      const val = -negamax(ns, depth - 1, -Infinity, -alpha, 1, w);
      const noisy = val + (Math.random() * 2 - 1) * jitter;
      if (val > bestScore) { bestScore = val; best = [mv]; }
      else if (val === bestScore) best.push(mv);
      if (val > alpha) alpha = val;
    }
    const pick = best[Math.floor(Math.random() * best.length)];
    return { move: pick || moves[0], score: bestScore };
  }

  const api = {
    initialBoard, newGame, cloneBoard, colorOf, typeOf, inside, findKing,
    isAttacked, inCheck, pseudoMoves, applyMove, legalMoves, status,
    evalWhite, evalSide, negativeInfinity: -Infinity, chooseMove,
    onlyKing, hasMatingMaterial, positionKey,
    VAL, POS, MATE,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.ChessEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
