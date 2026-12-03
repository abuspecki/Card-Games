// HTTP API: accounts, wallet & shop, friends & profiles, feedback, and the
// owner dashboard. Every request is validated here, on the server.
const crypto = require('crypto');
const { hashPassword, checkPassword, MODES, FEEDBACK_CATEGORIES, FEEDBACK_STATUSES } = require('./store');
const { CATALOG, SHOP_TABS, CHIPS_PER_COIN, EXCHANGE_FEE, CONVERT_RATE, TOPUP_TO, COIN_TO_CHIPS, dayString, GIFT_MIN_HANDS, GIFT_DAILY, GIFT_MIN, BOXES, rarityOf } = require('./coins');
const fb = require('./feedback');
const taskboard = require('./taskboard');

const THEMES = ['light', 'dark', 'system'];

const ONLINE_WINDOW = 70 * 1000;   // seen this recently = online
const INVITE_TTL = 10 * 60 * 1000;
const MAX_FRIENDS = 200;

function createApi(ctx) {
  // ctx: { store(), coins(), lobby, databaseError(), owners: Set(lowercase usernames) }
  const json = (res, code, body) => {
    res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(body));
  };

  function readBody(req, max = 20000) {
    return new Promise((resolve, reject) => {
      let data = '';
      req.on('data', (c) => { data += c; if (data.length > max) { reject(new Error('too large')); req.destroy(); } });
      req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch { reject(new Error('bad json')); } });
    });
  }

  // ----- rate limits -----
  const buckets = new Map();
  function limited(key, max, windowMs) {
    const now = Date.now();
    const b = buckets.get(key);
    if (!b || now > b.reset) { buckets.set(key, { count: 1, reset: now + windowMs }); return false; }
    b.count++;
    return b.count > max;
  }
  setInterval(() => { const now = Date.now(); for (const [k, b] of buckets) if (now > b.reset) buckets.delete(k); }, 60000).unref();

  const clientIp = (req) => String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const bearer = (req) => String(req.headers.authorization || '').replace(/^Bearer /, '');
  const isOwner = (user) => !!user && ctx.owners.has(user.username.toLowerCase());
  const ownerGifted = new Set();   // owners who got the owner's collection since the server started

  async function currentUser(req) {
    const token = bearer(req);
    if (!token || token.length > 200) return null;
    const user = await ctx.store().getUserBySession(token);
    if (user) {
      // Remember when we last saw them (used for "online" and activity), at most every 20s.
      const now = Date.now();
      if (now - (lastTouch.get(user.id) || 0) > 20000) {
        lastTouch.set(user.id, now);
        ctx.store().touchUser(user.id, now).catch(() => {});
      }
    }
    return user;
  }
  const lastTouch = new Map();

  async function newSession(user) {
    const token = crypto.randomBytes(32).toString('hex');
    await ctx.store().createSession(token, user.id);
    return { token, username: user.username, isOwner: isOwner(user), mustChange: !!user.must_change };
  }
  // Easy to read out loud or type on a phone: no 0/O, 1/l/I.
  function tempPassword() {
    const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
    const pick = () => Array.from({ length: 4 }, () => abc[crypto.randomInt(abc.length)]).join('');
    return `${pick()}-${pick()}`;
  }

  // Online if seen recently or sitting at a table with a live connection.
  function presence(userId, lastSeen) {
    const where = ctx.lobby.locate(userId);
    const online = (where && where.connected) || Date.now() - Number(lastSeen || 0) < ONLINE_WINDOW;
    return { online, where: online && where ? { table: where.table, tableName: where.tableName, game: where.game } : null };
  }

  // ----- friend invites (short-lived, kept in memory) -----
  const invites = new Map(); // userId -> [{ id, from, table, tableName, at }]
  const gifts = new Map();   // userId -> [{ from, amount, at }] chips received, not yet shown
  function invitesFor(userId) {
    const list = (invites.get(userId) || []).filter((i) => Date.now() - i.at < INVITE_TTL);
    invites.set(userId, list);
    return list;
  }

  // ---------- routes ----------
  async function handle(req, res, url) {
    const store = ctx.store();
    const coins = ctx.coins();
    const ip = clientIp(req);
    const method = req.method;

    // ===== accounts =====
    if (method === 'POST' && (url === '/api/register' || url === '/api/login')) {
      // Only failed attempts count (wrong password, name taken, …): 30 per network in 10 minutes.
      const fails = buckets.get(`auth:${ip}`);
      if (fails && Date.now() <= fails.reset && fails.count >= 30) return json(res, 429, { error: 'Too many failed attempts. Try again in a few minutes.' });
      const failed = (status, body) => { limited(`auth:${ip}`, 30, 10 * 60 * 1000); return json(res, status, body); };
      const body = await readBody(req);
      // Names may use any letters (ä, ö, ü, é, …), numbers, _ - . and single spaces.
      const username = String(body.username || '').normalize('NFC').trim().replace(/\s+/g, ' ');
      const password = String(body.password || '');
      if (url === '/api/register') {
        if ([...username].length < 3 || [...username].length > 16) return failed(400, { error: 'Your name needs 3–16 characters' });
        if (!/^[\p{L}\p{N}_.-]+(?: [\p{L}\p{N}_.-]+)*$/u.test(username)) return failed(400, { error: 'Use letters (ä, ö, ü are fine), numbers, spaces, _ - or . in your name' });
        if (password.length < 6 || password.length > 100) return failed(400, { error: 'Password must be at least 6 characters' });
        // Only accounts actually created count: 20 per network and hour (friends often share one Wi-Fi).
        const made = buckets.get(`register:${ip}`);
        if (made && Date.now() <= made.reset && made.count >= 20) return json(res, 429, { error: 'Many new accounts were just made from your network. Please try again in an hour.' });
        const user = await store.createUser(username, hashPassword(password));
        if (!user) return failed(409, { error: `The name “${username}” is already taken — try another` });
        limited(`register:${ip}`, 20, 60 * 60 * 1000);
        return json(res, 200, await newSession(user));
      }
      const user = await store.getUserByName(username);
      if (!user || !checkPassword(password, user.pass)) return failed(401, { error: 'Wrong username or password' });
      if (user.banned) return json(res, 403, { error: `This account has been suspended${user.ban_reason ? `: ${user.ban_reason}` : ''}` });
      return json(res, 200, await newSession(user));
    }
    if (method === 'POST' && url === '/api/logout') {
      const token = bearer(req);
      if (token) await store.deleteSession(token);
      return json(res, 200, { ok: true });
    }
    // Leave a table seat — works without the game connection (sendBeacon / keepalive fetch).
    if (method === 'POST' && url === '/api/leave') {
      const user = await currentUser(req);
      const body = await readBody(req).catch(() => ({}));
      const token = body.token ? String(body.token).slice(0, 80) : null;
      if (!user && !token) return json(res, 400, { error: 'Nothing to leave' });
      return json(res, 200, await ctx.lobby.leaveBy({ userId: user ? user.id : null, token, table: body.table ? String(body.table).slice(0, 20) : null }));
    }
    if (method === 'GET' && url === '/api/me') {
      const user = await currentUser(req);
      if (!user) return json(res, 401, { error: 'Not logged in' });
      // owners get the owner's collection (once per server start is enough to check)
      if (isOwner(user) && !ownerGifted.has(user.id)) {
        ownerGifted.add(user.id);
        for (const item of require('./coins').OWNER_ITEMS) await coins.grantItem(user.id, item).catch((e) => console.error('owner items', e));
      }
      return json(res, 200, { username: user.username, isOwner: isOwner(user), mustChange: !!user.must_change, theme: await store.getTheme(user.id), stats: await store.userStats(user.id), seat: ctx.lobby.locate(user.id) });
    }
    // Change your own password. After an owner reset the old (temporary) one isn't asked again.
    if (method === 'POST' && url === '/api/me/password') {
      const user = await currentUser(req);
      if (!user) return json(res, 401, { error: 'Please sign in first' });
      if (limited(`pw:${user.id}`, 10, 10 * 60 * 1000)) return json(res, 429, { error: 'Too many attempts. Try again in a few minutes.' });
      const body = await readBody(req);
      const password = String(body.password || '');
      if (password.length < 6 || password.length > 100) return json(res, 400, { error: 'The new password needs at least 6 characters' });
      const full = await store.getUserByName(user.username);
      if (!full) return json(res, 404, { error: 'Account not found' });
      if (!full.must_change && !checkPassword(String(body.current || ''), full.pass)) return json(res, 400, { error: 'Your current password is not right' });
      if (checkPassword(password, full.pass)) return json(res, 400, { error: 'Please choose a password different from the old one' });
      await store.setPassword(user.id, hashPassword(password), false);
      // sign out every other device, keep this one
      const token = bearer(req);
      await store.deleteUserSessions(user.id);
      await store.createSession(token, user.id);
      return json(res, 200, { ok: true });
    }
    if (method === 'POST' && url === '/api/me/theme') {
      const user = await currentUser(req);
      if (!user) return json(res, 401, { error: 'Please sign in first' });
      const body = await readBody(req);
      if (!THEMES.includes(body.theme)) return json(res, 400, { error: 'Unknown theme' });
      await store.setTheme(user.id, body.theme);
      return json(res, 200, { ok: true });
    }

    // ===== error reports from players' browsers =====
    if (method === 'POST' && url === '/api/client-error') {
      if (limited(`clienterr:${ip}`, 30, 10 * 60 * 1000)) return json(res, 429, { error: 'Too many reports' });
      const body = await readBody(req).catch(() => ({}));
      const who = await currentUser(req).catch(() => null);
      ctx.errors.record('browser', String(body.message || 'Unknown browser error').slice(0, 500), {
        stack: String(body.stack || '').slice(0, 3000),
        context: `${String(body.where || '').slice(0, 80)} · ${who ? who.username : 'guest'} · ${String(body.ua || req.headers['user-agent'] || '').slice(0, 140)}`,
      });
      return json(res, 200, { ok: true });
    }

    // ===== public data =====
    if (method === 'GET' && url === '/api/leaderboard/weekly') {
      const user = await currentUser(req);
      return json(res, 200, await ctx.weekly.view(user ? user.id : null));
    }
    if (method === 'GET' && url === '/api/leaderboard') {
      const mode = new URL(req.url, 'http://x').searchParams.get('mode');
      // 'overall': chips won in poker against real people, blackjack and roulette together
      const OVERALL = ['friends', 'blackjack', 'roulette'];
      const m = mode === 'overall' ? 'overall' : MODES.includes(mode) ? mode : 'friends';
      const limit = Math.max(1, Math.min(50, Number(new URL(req.url, 'http://x').searchParams.get('limit')) || 50));
      return json(res, 200, { mode: m, persistent: store.kind === 'postgres', databaseError: ctx.databaseError(), rows: await store.leaderboard(m === 'overall' ? OVERALL : m, limit) });
    }
    if (method === 'GET' && url === '/api/tables') return json(res, 200, { tables: [...ctx.lobby.rooms.values()].filter((r) => !r.private).map(ctx.lobby.tableSummary), maintenance: ctx.lobby.maintenanceInfo(), announcement: ctx.lobby.currentAnnouncement(), piggy: await ctx.piggy.info() });
    if (method === 'GET' && url === '/api/status') {
      return json(res, 200, {
        database: store.kind === 'postgres' ? 'connected' : (process.env.DATABASE_URL ? 'failed' : 'not configured'),
        databaseError: ctx.databaseError(),
        // for deploys: safe to restart when idle (no hand running anywhere)
        idle: ctx.lobby.isIdle(), players: ctx.lobby.playerCount(), maintenance: ctx.lobby.maintenanceInfo(),
      });
    }
    if (method === 'GET' && url === '/api/shop') {
      return json(res, 200, { items: CATALOG.map((i) => ({ ...i, rarity: rarityOf(i) })), slots: SHOP_TABS, boxes: BOXES, onlyBoxes: true, rules: { chipsPerCoin: CHIPS_PER_COIN, fee: EXCHANGE_FEE, convertRate: CONVERT_RATE, coinToChips: COIN_TO_CHIPS, topUpTo: TOPUP_TO } });
    }
    const profileMatch = url.match(/^\/api\/players\/([^/]{1,64})$/);
    if (method === 'GET' && profileMatch) {
      const viewer = await currentUser(req);
      const u = await store.getUserByName(profileMatch[1]);
      if (!u || u.banned) return json(res, 404, { error: 'Player not found' });
      const full = await store.getUser(u.id);
      const look = await coins.lookOf(u.id);
      let friendship = null;
      if (viewer && viewer.id !== u.id) {
        const f = await store.getFriendship(viewer.id, u.id);
        friendship = f ? (f.status === 'accepted' ? 'friends' : f.requested_by === viewer.id ? 'sent' : 'received') : 'none';
      }
      const stats = await store.userStats(u.id);
      const isMe = !!viewer && viewer.id === u.id;
      // Highlights for everyone; the recent form only for friends and the player.
      const sum = (k) => stats.reduce((x, r) => x + Number(r[k] || 0), 0);
      const hands = sum('hands'), wins = sum('wins');
      const byHands = stats.slice().sort((a, b) => b.hands - a.hands)[0];
      const chipModes = stats.filter((r) => !['durak', 'flamingo'].includes(r.mode) && Number(r.net) > 0).sort((a, b) => b.net - a.net);
      let achievements = [];
      try { achievements = (await ctx.quests.view(u.id)).achievements.filter((x) => x.done).map((x) => x.text); } catch { /* ignore */ }
      let week = null;
      try { week = await store.weeklyOf(require('./weekly').weekKey(), u.id); } catch { /* ignore */ }
      const showForm = isMe || friendship === 'friends';
      return json(res, 200, {
        username: u.username, memberSince: full.created_at, ...look,
        ...presence(u.id, full.last_seen),
        stats, friends: await store.countFriends(u.id),
        isMe, friendship,
        highlights: {
          hands, wins, winRate: hands ? Math.round((wins / hands) * 100) : 0,
          favorite: byHands ? byHands.mode : null,
          best: chipModes[0] ? { mode: chipModes[0].mode, net: Number(chipModes[0].net) } : null,
          biggestPot: Math.max(0, ...stats.map((r) => Number(r.biggest_pot) || 0)),
          achievements, achievementsTotal: require('./quests').ACHIEVEMENTS.length,
          week: week ? { place: week.place, net: week.net } : null,
        },
        form: showForm ? (await store.handHistory(u.id, 12)).map((h) => ({ mode: h.mode, won: !!h.won, net: h.net })) : null,
      });
    }

    // ===== feedback (guests welcome) =====
    if (method === 'POST' && url === '/api/feedback') {
      const user = await currentUser(req);
      if (limited(`fb:${ip}`, 5, 60 * 60 * 1000) || (user && limited(`fbu:${user.id}`, 15, 24 * 60 * 60 * 1000))) {
        return json(res, 429, { error: 'Thanks — you\'ve sent a lot of feedback already. Please try again later.' });
      }
      const body = await readBody(req);
      const category = FEEDBACK_CATEGORIES.includes(body.category) ? body.category : 'general';
      const message = String(body.message || '').trim();
      if (message.length < 5) return json(res, 400, { error: 'Please write a little more (at least 5 characters)' });
      if (message.length > 2000) return json(res, 400, { error: 'Please keep it under 2,000 characters' });
      const context = String(body.context || '').slice(0, 200);
      await store.addFeedback({ userId: user && user.id, username: user ? user.username : null, category, message, context });
      return json(res, 200, { ok: true });
    }

    // ===== everything below needs an account =====
    const user = await currentUser(req);
    const needsAuth = url.startsWith('/api/wallet') || url.startsWith('/api/shop/') || url.startsWith('/api/friends') || url.startsWith('/api/presence') || url.startsWith('/api/admin');
    if (needsAuth && !user) return json(res, 401, { error: 'Please sign in first' });

    // ----- wallet -----
    if (url.startsWith('/api/wallet') || url.startsWith('/api/shop/')) {
      if (method === 'GET' && url === '/api/wallet') return json(res, 200, await coins.getStatus(user.id));
      const prev = url.match(/^\/api\/shop\/box\/([a-z]+)$/);
      if (method === 'GET' && prev) { const r = await coins.boxPreview(user.id, prev[1]); return json(res, r.error ? 400 : 200, r); }
      if (method === 'GET' && url === '/api/wallet/history') return json(res, 200, { entries: await coins.history(user.id, 60) });
      if (method !== 'POST') return json(res, 404, { error: 'Not found' });
      if (limited(`wallet:${user.id}`, 60, 60 * 1000)) return json(res, 429, { error: 'Slow down a little' });
      const body = await readBody(req);
      let r;
      if (url === '/api/wallet/daily') { r = await coins.claimDaily(user.id); if (r && r.streak) ctx.quests.onStreak(user.id, r.streak); }
      else if (url === '/api/wallet/bankrupt') r = await coins.claimBankrupt(user.id);
      else if (url === '/api/wallet/convert') r = await coins.convert(user.id, body.coins);
      else if (url === '/api/wallet/buychips') r = await coins.buyChips(user.id, body.coins);
      else if (url === '/api/shop/buy') r = { error: 'Skins now come only from boxes — open one in the shop' };
      else if (url === '/api/shop/box') r = await coins.openBox(user.id, String(body.box || ''), String(body.pay || 'coins'));
      else if (url === '/api/shop/equip') {
        r = await coins.equip(user.id, String(body.slot || ''), body.item ? String(body.item) : null);
        if (r.ok && ['badge', 'avatar', 'tag', 'cardback', 'chips', 'turn', 'victory', 'chesspieces'].includes(body.slot)) ctx.lobby.refreshLook(user.id);
      } else return json(res, 404, { error: 'Not found' });
      if (r.error) return json(res, 400, r);
      const wallet = await coins.getStatus(user.id);
      // boxes and the day-7 skin count for quests, achievements and completed categories
      if (url === '/api/shop/box') { ctx.quests.onEvent(user.id, 'box'); ctx.quests.onEvent(user.id, 'collection', { owned: wallet.owned }); }
      if (url === '/api/wallet/daily' && r.item) ctx.quests.onEvent(user.id, 'collection', { owned: wallet.owned });
      return json(res, 200, { ...r, wallet });
    }

    // ----- daily quests & achievements -----
    if (method === 'GET' && url === '/api/quests') {
      if (!user) return json(res, 401, { error: 'Sign in for daily quests' });
      return json(res, 200, await ctx.quests.view(user.id));
    }

    // ----- private tables -----
    if (method === 'POST' && url === '/api/private') {
      if (!user) return json(res, 401, { error: 'Sign in to open a private table' });
      if (limited(`private:${user.id}`, 30, 10 * 60 * 1000)) return json(res, 429, { error: 'Slow down a little' });
      const body = await readBody(req);
      const r = ctx.lobby.createPrivate(user.id, user.username, String(body.game || ''), { stake: body.stake, buyIn: body.buyIn, minutes: body.minutes });
      if (r.error) return json(res, 400, r);
      return json(res, 200, r);
    }
    const privMatch = url.match(/^\/api\/private\/([A-Za-z0-9-]{3,12})$/);
    if (method === 'GET' && privMatch) {
      let code = privMatch[1].toUpperCase();
      if (!code.startsWith('P-')) code = 'P-' + code;
      const room = ctx.lobby.rooms.get(code);
      if (!room || !room.private) return json(res, 404, { error: 'No private table with that code — check it with your friend' });
      return json(res, 200, ctx.lobby.tableSummary(room));
    }

    // ----- Gold Rush (solo game, members only) -----
    if (url.startsWith('/api/goldrush')) {
      if (!user) return json(res, 401, { error: 'Sign in to play Gold Rush' });
      const g = ctx.goldrush;
      if (method === 'GET' && url === '/api/goldrush') return json(res, 200, g.state(user.id));
      if (method !== 'POST') return json(res, 404, { error: 'Not found' });
      if (limited(`goldrush:${user.id}`, 120, 60 * 1000)) return json(res, 429, { error: 'Slow down a little' });
      const body = await readBody(req);
      let r;
      if (url === '/api/goldrush/start') r = await g.start(user.id, body.stake, String(body.level || ''));
      else if (url === '/api/goldrush/dig') r = await g.dig(user.id);
      else if (url === '/api/goldrush/cashout') r = await g.cashout(user.id);
      else return json(res, 404, { error: 'Not found' });
      if (r.error) return json(res, 400, r);
      return json(res, 200, { ...r, wallet: await coins.getStatus(user.id) });
    }

    // ----- presence: heartbeat + invites + pending requests -----
    if (url === '/api/presence') {
      const friends = await store.listFriends(user.id);
      return json(res, 200, {
        invites: invitesFor(user.id),
        requests: friends.filter((f) => f.status === 'pending' && f.requested_by !== user.id).length,
        onlineFriends: friends.filter((f) => f.status === 'accepted' && presence(f.id, f.last_seen).online).length,
        questNews: await ctx.quests.takeNews(user.id),
        gifts: (() => { const g = gifts.get(user.id) || []; gifts.delete(user.id); return g; })(),
      });
    }

    // ----- friends -----
    if (url.startsWith('/api/friends')) {
      if (method === 'GET' && url === '/api/friends') {
        const list = await store.listFriends(user.id);
        const out = await Promise.all(list.map(async (f) => ({
          username: f.username,
          status: f.status === 'accepted' ? 'friend' : f.requested_by === user.id ? 'sent' : 'received',
          ...(f.status === 'accepted' ? presence(f.id, f.last_seen) : { online: false, where: null }),
          avatar: (await coins.lookOf(f.id)).avatar,
        })));
        return json(res, 200, { friends: out });
      }
      if (method !== 'POST') return json(res, 404, { error: 'Not found' });
      const body = await readBody(req);
      const other = await store.getUserByName(String(body.username || ''));
      if (!other || other.banned) return json(res, 404, { error: 'No player with that name' });
      if (other.id === user.id) return json(res, 400, { error: 'That\'s you!' });
      const rel = await store.getFriendship(user.id, other.id);

      if (url === '/api/friends/request') {
        if (limited(`freq:${user.id}`, 30, 60 * 60 * 1000)) return json(res, 429, { error: 'Too many friend requests — try again later' });
        if (rel && rel.status === 'accepted') return json(res, 400, { error: `You're already friends with ${other.username}` });
        if (rel && rel.requested_by === user.id) return json(res, 400, { error: 'Request already sent' });
        if (rel && rel.requested_by === other.id) { // they asked first: accept
          await store.acceptFriend(user.id, other.id);
          return json(res, 200, { ok: true, status: 'friend' });
        }
        if ((await store.countFriends(user.id)) >= MAX_FRIENDS) return json(res, 400, { error: `You can have up to ${MAX_FRIENDS} friends` });
        await store.addFriendRequest(user.id, other.id);
        return json(res, 200, { ok: true, status: 'sent' });
      }
      if (url === '/api/friends/respond') {
        if (!rel || rel.status !== 'pending' || rel.requested_by !== other.id) return json(res, 400, { error: 'No request from that player' });
        if (body.accept) { await store.acceptFriend(user.id, other.id); return json(res, 200, { ok: true, status: 'friend' }); }
        await store.removeFriendship(user.id, other.id);
        return json(res, 200, { ok: true, status: 'none' });
      }
      if (url === '/api/friends/remove') {
        if (!rel) return json(res, 400, { error: 'You aren\'t connected with that player' });
        await store.removeFriendship(user.id, other.id);
        return json(res, 200, { ok: true, status: 'none' });
      }
      if (url === '/api/friends/invite') {
        if (!rel || rel.status !== 'accepted') return json(res, 400, { error: 'You can only invite friends' });
        const room = ctx.lobby.rooms.get(String(body.table || '').toUpperCase());
        if (!room) return json(res, 400, { error: 'Unknown table' });
        if (limited(`inv:${user.id}`, 20, 10 * 60 * 1000)) return json(res, 429, { error: 'Too many invites — try again in a few minutes' });
        const list = invitesFor(other.id).filter((i) => i.from !== user.username);
        list.push({ id: crypto.randomUUID(), from: user.username, table: room.id, tableName: room.name, game: room.game, at: Date.now() });
        invites.set(other.id, list.slice(-10));
        return json(res, 200, { ok: true });
      }
      // Send chips to a friend (limits against second accounts: see coins.js)
      if (url === '/api/friends/chips') {
        if (!rel || rel.status !== 'accepted') return json(res, 400, { error: 'You can only send chips to friends' });
        if (limited(`gift:${user.id}`, 20, 60 * 60 * 1000)) return json(res, 429, { error: 'Too many gifts — try again later' });
        const hands = (await store.userStats(user.id)).reduce((a, s) => a + Number(s.hands || 0), 0);
        if (hands < GIFT_MIN_HANDS) return json(res, 400, { error: `Play ${GIFT_MIN_HANDS - hands} more rounds before you can send chips` });
        const r = await coins.sendChips(user.id, other.id, body.amount, user.username, other.username);
        if (r.error) return json(res, 400, r);
        ctx.quests.onEvent(user.id, 'gift', r.sent);
        const list = gifts.get(other.id) || [];
        list.push({ from: user.username, amount: r.sent, at: Date.now() });
        gifts.set(other.id, list.slice(-10));
        return json(res, 200, { ...r, wallet: await coins.getStatus(user.id) });
      }
      if (url === '/api/friends/dismiss') {
        invites.set(user.id, invitesFor(user.id).filter((i) => i.id !== String(body.id || '')));
        return json(res, 200, { ok: true });
      }
      return json(res, 404, { error: 'Not found' });
    }

    // ===== owner dashboard =====
    if (url.startsWith('/api/admin')) {
      if (!isOwner(user)) return json(res, 403, { error: 'Owners only' });
      const now = Date.now();

      if (method === 'GET' && url === '/api/admin/feedback/overview') {
        return json(res, 200, fb.analyze(await store.listFeedback(null, 5000)));
      }
      // The development board lives in GitHub Issues (see taskboard.js).
      if (method === 'GET' && url === '/api/admin/tasks') {
        try { return json(res, 200, await taskboard.board()); }
        catch (e) { return json(res, 502, { error: `Could not reach GitHub (${e.message})`, links: taskboard.links() }); }
      }
      // Feedback -> a pre-filled "new task" form on GitHub; the feedback is marked read.
      if (method === 'POST' && url === '/api/admin/feedback/totask') {
        const body = await readBody(req);
        const ids = (Array.isArray(body.ids) ? body.ids : []).map(Number).filter(Number.isInteger).slice(0, 200);
        if (!ids.length) return json(res, 400, { error: 'Choose some feedback first' });
        const all = await store.listFeedback(null, 5000);
        const chosen = all.filter((f) => ids.includes(f.id));
        if (!chosen.length) return json(res, 404, { error: 'Feedback not found' });
        const lead = fb.analyze(chosen).clusters[0];
        const beschreibung = `Aus ${chosen.length} Feedback-Nachricht${chosen.length === 1 ? '' : 'en'} (${lead.topicLabel}, ${lead.level}):\n\n`
          + chosen.map((f) => `- ${f.username || 'Gast'}: ${f.message.replace(/\s+/g, ' ')}`).join('\n');
        for (const f of chosen) if (f.status === 'new') await store.setFeedbackStatus(f.id, 'read');
        return json(res, 200, { ok: true, url: taskboard.links({ title: lead.title, beschreibung }).newTask });
      }

      // ----- owner tools: everyone at once -----
      if (method === 'POST' && url === '/api/admin/gift') {
        const body = await readBody(req);
        const chips = Math.floor(Number(body.chips) || 0), cns = Math.floor(Number(body.coins) || 0);
        if ((!chips && !cns) || chips < 0 || cns < 0 || chips > 100000 || cns > 10000) return json(res, 400, { error: 'Choose a gift of up to 100,000 chips and 10,000 coins' });
        const ids = await store.allUserIds();
        for (const id of ids) await coins.adjust(id, cns, chips, 'gift');
        const what = [chips && `${chips.toLocaleString('en-US')} chips`, cns && `${cns.toLocaleString('en-US')} coins`].filter(Boolean).join(' and ');
        await store.logAdmin(user.username, `gift to all ${ids.length} members: ${what}`);
        if (body.announce !== false) ctx.lobby.announce(`🎁 A gift from the house: ${what} for every member!`, 30);
        return json(res, 200, { ok: true, members: ids.length });
      }
      if (method === 'POST' && url === '/api/admin/announce') {
        const body = await readBody(req);
        const text = String(body.text || '').trim();
        const a = ctx.lobby.announce(text, Math.max(1, Math.min(240, Number(body.minutes) || 15)));
        if (text) await store.logAdmin(user.username, `announcement: ${text}`);
        return json(res, 200, { ok: true, announcement: a });
      }
      if (method === 'GET' && url === '/api/admin/activity') {
        return json(res, 200, { hands: await store.recentHands(60), log: await store.adminLog(40) });
      }
      // Error monitoring
      if (method === 'GET' && url === '/api/admin/errors') return json(res, 200, { errors: ctx.errors.list() });
      if (method === 'POST' && url === '/api/admin/errors/clear') {
        const body = await readBody(req);
        ctx.errors.clear(body.key ? String(body.key).slice(0, 40) : null);
        return json(res, 200, { ok: true });
      }
      // Announce an update: countdown for everyone, no new hands once it runs out.
      if (method === 'POST' && url === '/api/admin/maintenance') {
        const body = await readBody(req);
        const minutes = Math.max(0, Math.min(60, Number(body.minutes) || 0));
        console.log(`[admin] ${user.username} ${minutes ? `announced an update in ${minutes} min` : 'cancelled the update notice'}`);
        return json(res, 200, { ok: true, maintenance: ctx.lobby.setMaintenance(minutes) });
      }
      // ----- backups -----
      if (method === 'GET' && url === '/api/admin/backups') {
        return json(res, 200, { backups: await ctx.backups.list(), database: store.kind });
      }
      if (method === 'POST' && url === '/api/admin/backups') {
        const b = await ctx.backups.make('manual');
        await store.logAdmin(user.username, `made a backup (${b.summary.users} accounts)`);
        return json(res, 200, { ok: true, backup: b });
      }
      const bm = url.match(/^\/api\/admin\/backups\/(\d+)\/(download|restore)$/);
      const isUpload = method === 'POST' && url === '/api/admin/restore-upload';
      if (bm && bm[2] === 'download' && method === 'GET') {
        const data = await ctx.backups.read(bm[1]);
        if (!data) return json(res, 404, { error: 'Backup not found' });
        const name = `cardgames-backup-${String(data.at || '').slice(0, 16).replace(/[:T]/g, '-')}.json`;
        res.writeHead(200, { 'Content-Type': 'application/json', 'Content-Disposition': `attachment; filename="${name}"`, 'Cache-Control': 'no-store' });
        return res.end(JSON.stringify(data));
      }
      if ((bm && bm[2] === 'restore' && method === 'POST') || isUpload) {
        const body = await readBody(req, isUpload ? 60 * 1024 * 1024 : 20000).catch((e) => ({ _err: e.message }));
        if (body._err) return json(res, 400, { error: body._err === 'too large' ? 'The file is too large' : 'That file could not be read' });
        if (body.confirm !== 'RESTORE') return json(res, 400, { error: 'Please confirm the restore' });
        const seated = ctx.lobby.playerCount() + (ctx.goldrush._rounds ? ctx.goldrush._rounds.size : 0);
        if (seated) return json(res, 409, { error: `${seated} player${seated === 1 ? ' is' : 's are'} still playing. Announce an update and wait until the tables are empty.` });
        const data = isUpload ? body.backup : await ctx.backups.read(bm[1]);
        if (!data) return json(res, 404, { error: 'Backup not found' });
        let r;
        try { r = await ctx.backups.restore(data); } catch (e) { console.error('restore failed', e); return json(res, 500, { error: `The restore failed, nothing was changed (${String(e.message).slice(0, 120)})` }); }
        if (r.error) return json(res, 400, r);
        // every login was cleared; keep the owner who did this signed in
        const me = await store.getUserByName(user.username);
        if (me) await store.createSession(bearer(req), me.id);
        await store.logAdmin(user.username, `restored the backup from ${String(data.at || '?').slice(0, 16).replace('T', ' ')} (${r.summary.users} accounts)`);
        console.log(`[admin] ${user.username} restored a backup from ${data.at}`);
        return json(res, 200, { ...r, signedIn: !!me });
      }
      if (method === 'GET' && url === '/api/admin/overview') {
        const since = dayString(now - 13 * 86400000);
        return json(res, 200, {
          totals: await store.totals(now),
          live: ctx.lobby.liveStats(),
          activity: await store.activity(since),
          economy: { ...(await store.economy(7)), piggy: await ctx.piggy.info() },
          database: store.kind,
        });
      }
      if (method === 'GET' && url === '/api/admin/players') {
        const sp = new URL(req.url, 'http://x').searchParams;
        const search = String(sp.get('search') || '').slice(0, 32);
        const offset = Math.max(0, Math.floor(Number(sp.get('offset')) || 0));
        const r = await store.listPlayers({ search, limit: 50, offset });
        r.players = r.players.map((p) => ({ ...p, ...presence(p.id, p.last_seen), isOwner: ctx.owners.has(p.username.toLowerCase()) }));
        return json(res, 200, r);
      }
      const pm = url.match(/^\/api\/admin\/players\/(\d+)(?:\/(ban|unban|adjust|password))?$/);
      if (pm) {
        const id = Number(pm[1]);
        const target = await store.getUser(id);
        if (!target) return json(res, 404, { error: 'Player not found' });
        if (method === 'GET' && !pm[2]) {
          return json(res, 200, {
            player: { ...target, ...presence(id, target.last_seen), isOwner: ctx.owners.has(target.username.toLowerCase()) },
            wallet: await coins.getStatus(id),
            stats: await store.userStats(id),
            history: await store.handHistory(id, 50),
            coinLog: await coins.history(id, 40),
            seat: ctx.lobby.locate(id),
            friends: await store.countFriends(id),
          });
        }
        if (method !== 'POST') return json(res, 404, { error: 'Not found' });
        const body = await readBody(req);
        if (pm[2] === 'ban') {
          if (ctx.owners.has(target.username.toLowerCase())) return json(res, 400, { error: 'Owners can\'t be banned' });
          const reason = String(body.reason || '').trim().slice(0, 200);
          await store.setBanned(id, true, reason);
          await store.deleteUserSessions(id);
          await ctx.lobby.kick(id, `Your account has been suspended${reason ? `: ${reason}` : ''}`);
          console.log(`[admin] ${user.username} banned ${target.username}${reason ? ` (${reason})` : ''}`);
          return json(res, 200, { ok: true });
        }
        if (pm[2] === 'password') {
          if (ctx.owners.has(target.username.toLowerCase())) return json(res, 400, { error: 'Owner passwords can only be changed by the owner' });
          const password = tempPassword();
          await store.setPassword(id, hashPassword(password), true);
          await store.deleteUserSessions(id);
          await store.logAdmin(user.username, `set a temporary password for ${target.username}`);
          console.log(`[admin] ${user.username} reset the password of ${target.username}`);
          return json(res, 200, { ok: true, password });
        }
        if (pm[2] === 'unban') {
          await store.setBanned(id, false, null);
          console.log(`[admin] ${user.username} unbanned ${target.username}`);
          return json(res, 200, { ok: true });
        }
        if (pm[2] === 'adjust') {
          const r = await coins.adjust(id, body.coins, body.chips);
          if (r.error) return json(res, 400, r);
          console.log(`[admin] ${user.username} adjusted ${target.username}: coins ${body.coins || 0}, chips ${body.chips || 0}`);
          await store.logAdmin(user.username, `adjusted ${target.username}: ${body.chips ? `${body.chips > 0 ? '+' : ''}${body.chips} chips ` : ''}${body.coins ? `${body.coins > 0 ? '+' : ''}${body.coins} coins` : ''}`.trim());
          return json(res, 200, { ok: true, ...r });
        }
      }
      if (method === 'GET' && url === '/api/admin/feedback') {
        const status = new URL(req.url, 'http://x').searchParams.get('status');
        return json(res, 200, { feedback: await store.listFeedback(FEEDBACK_STATUSES.includes(status) ? status : null) });
      }
      const fm = url.match(/^\/api\/admin\/feedback\/(\d+)(?:\/(delete))?$/);
      if (fm && method === 'POST') {
        const id = Number(fm[1]);
        if (fm[2] === 'delete') return json(res, (await store.removeFeedback(id)) ? 200 : 404, { ok: true });
        const body = await readBody(req);
        if (!FEEDBACK_STATUSES.includes(body.status)) return json(res, 400, { error: 'Unknown status' });
        return json(res, (await store.setFeedbackStatus(id, body.status)) ? 200 : 404, { ok: true });
      }
      return json(res, 404, { error: 'Not found' });
    }

    return json(res, 404, { error: 'Not found' });
  }

  return {
    handle: (req, res, url) => handle(req, res, url).catch((e) => {
      if (e && /too large|bad json/.test(e.message)) return json(res, 400, { error: 'Bad request' });
      console.error('api error', e);
      json(res, 500, { error: 'Server error' });
    }),
  };
}

module.exports = { createApi };
