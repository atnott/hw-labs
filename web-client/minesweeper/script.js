
(() => {
    'use strict';
  
    const W = 12, H = 12, MINES = 20;
  
    const neighbors = i => {
      const x = i % W, y = (i / W) | 0, out = [];
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && nx < W && ny >= 0 && ny < H) out.push(ny * W + nx);
        }
      return out;
    };
  
    const emptyBoard = () =>
      Array.from({ length: W * H }, () => ({ mine: false, adj: 0, open: false, flag: false }));
  
    function placeMines(board, safeIndex) {
      const safe = new Set([safeIndex, ...neighbors(safeIndex)]);
      const pool = [];
      for (let i = 0; i < W * H; i++) if (!safe.has(i)) pool.push(i);
      if (MINES > pool.length) throw new Error('мин больше, чем свободных клеток');
  
      for (let n = 0; n < MINES; n++) {               // частичный Фишер-Йетс
        const r = n + Math.floor(Math.random() * (pool.length - n));
        [pool[n], pool[r]] = [pool[r], pool[n]];
        board[pool[n]].mine = true;
      }
      board.forEach((c, i) => { c.adj = neighbors(i).filter(n => board[n].mine).length; });
    }
  
    function floodOpen(board, index) {
      let count = 0;
      const stack = [index];
      while (stack.length) {
        const i = stack.pop(), c = board[i];
        if (c.open || c.flag) continue;
        c.open = true;
        count++;
        if (c.adj === 0) for (const n of neighbors(i)) if (!board[n].open) stack.push(n);
      }
      return count;
    }
  
    // chord: открыть соседей цифры, когда флагов вокруг ровно столько, сколько она показывает.
    // Возвращает число открытых клеток, -1, если флаг стоит не на мине.
    function chord(board, index) {
      const cell = board[index];
      if (!cell.open || !cell.adj) return 0;
      const ns = neighbors(index);
      if (ns.filter(n => board[n].flag).length !== cell.adj) return 0;
      let count = 0;
      for (const n of ns) {
        if (board[n].open || board[n].flag) continue;
        if (board[n].mine) return -1;
        count += floodOpen(board, n);
      }
      return count;
    }
  
    // self-check на временной доске: node game.js
    {
      const assert = (ok, msg) => { if (!ok) throw new Error('self-check: ' + msg); };
      const board = emptyBoard();
      placeMines(board, 40);
      assert(board.filter(c => c.mine).length === MINES, 'число мин');
      assert([40, ...neighbors(40)].every(i => !board[i].mine), 'первый клик безопасен');
      assert(neighbors(0).length === 3 && neighbors(40).length === 8, 'соседи');
      const count = floodOpen(board, 40);
      assert(count > 0 && !board.some(c => c.open && c.mine), 'заливка');
  
      const b2 = emptyBoard();
      b2[0].mine = true;
      b2.forEach((c, i) => { c.adj = neighbors(i).filter(n => b2[n].mine).length; });
      b2[1].open = true;
      assert(chord(b2, 1) === 0 && !b2.some(c => c.open && c !== b2[1]), 'chord ждёт флаги');
      b2[0].flag = true;
      assert(chord(b2, 1) > 0 && !b2[0].open && !b2.some(c => c.open && c.mine), 'chord открывает безопасных');
  
      const b3 = emptyBoard();
      b3[0].mine = true; b3[2].mine = true;
      b3.forEach((c, i) => { c.adj = neighbors(i).filter(n => b3[n].mine).length; });
      b3[1].open = true; b3[0].flag = true; b3[13].flag = true;   // второй флаг не на мине
      assert(chord(b3, 1) === -1, 'chord ловит неверный флаг');
    }
  
    if (typeof document === 'undefined') {
      console.log('self-check ok');
      return;
    }
  
    const grid = document.querySelector('#grid');
    const status = document.querySelector('#status');
    const restart = document.querySelector('#restart');
    grid.style.setProperty('--w', W);
  
    let cells = emptyBoard();
    let started = false, over = false, opened = 0, cursor = -1;
  
    function draw() {
      cells.forEach((c, i) => {
        const b = grid.children[i];
        b.className = 'cell' + (i === cursor ? ' cursor' : '')
          + (c.open ? ' open' : '') + (c.flag ? ' flag' : '');
        b.textContent = c.open ? (c.mine ? '*' : c.adj || '') : (c.flag ? '⚑' : '');
        b.setAttribute('aria-label',
          c.open ? (c.mine ? 'мина' : c.adj ? 'открыто, рядом мин: ' + c.adj : 'пусто')
                 : c.flag ? 'флаг' : 'закрыто');
      });
    }
  
    function newGame() {
      cells = emptyBoard();
      started = false;
      over = false;
      opened = 0;
      status.textContent = '';
      draw();
    }
  
    function open(i) {
      const cell = cells[i];
      if (over || cell.open || cell.flag) return;
      if (!started) { started = true; placeMines(cells, i); }
      if (cell.mine) return lose();
      opened += floodOpen(cells, i);
      if (opened === W * H - MINES) return win();
      draw();
    }
  
    function activate(i) {
      if (over) return;
      if (!cells[i].open) return open(i);
      const got = chord(cells, i);
      if (got < 0) return lose();
      if (!got) return;
      opened += got;
      if (opened === W * H - MINES) return win();
      draw();
    }
  
    function toggleFlag(i) {
      const cell = cells[i];
      if (over || cell.open) return;
      cell.flag = !cell.flag;
      draw();
    }
  
    function lose() {
      over = true;
      for (const c of cells) if (c.mine) c.open = true;
      status.textContent = 'Проиграл';
      draw();
    }
  
    function win() {
      over = true;
      status.textContent = 'Победа';
      draw();
    }
  
    for (let i = 0; i < W * H; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cell';
      b.addEventListener('click', () => activate(i));
      b.addEventListener('contextmenu', e => { e.preventDefault(); toggleFlag(i); });
      grid.append(b);
    }
  
    const select = i => { cursor = i; draw(); };
  
    grid.addEventListener('mouseover', e => {
      const b = e.target.closest('.cell');
      if (b) select([...grid.children].indexOf(b));
    });
    grid.addEventListener('focusin', e => {
      const b = e.target.closest('.cell');
      if (b) select([...grid.children].indexOf(b));
    });
  
    const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  
    document.addEventListener('keydown', e => {
      const dir = ARROWS[e.key];
      if (dir) {
        e.preventDefault();
        const x = cursor < 0 ? 0 : cursor % W, y = cursor < 0 ? 0 : (cursor / W) | 0;
        select(Math.min(H - 1, Math.max(0, y + dir[1])) * W
             + Math.min(W - 1, Math.max(0, x + dir[0])));
        return;
      }
  
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      const space = e.code === 'Space' || e.key === ' ';
      const enter = e.key === 'Enter';
      if (space || enter) {
        if (e.target === restart || cursor < 0) return;   // кнопке и пустому полю: родное поведение
        e.preventDefault();
        if (over) return newGame();                       // после конца игры Space/Enter тоже начинают заново
        if (e.ctrlKey) toggleFlag(cursor); else activate(cursor);
        return;
      }
  
      if (e.ctrlKey || e.metaKey || e.altKey) return;     // не перехватываем Ctrl+R, Ctrl+F и т.п.
      if (e.code === 'KeyR' || k === 'r' || k === 'к') return newGame();
    });
  
    restart.addEventListener('click', e => { newGame(); if (e.detail) restart.blur(); });
    newGame();
  })();