// Next Step PTE API — one file: setup, helpers, and every route.
// Run: npm install && npm start   (reads .env, serves http://localhost:8000/api)
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const mysql = require('mysql2/promise');

const db = mysql.createPool({
  host: process.env.DB_HOST, port: +process.env.DB_PORT, user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD, database: process.env.DB_DATABASE,
  timezone: 'Z', connectionLimit: 10,
  // tinyint(1) -> true/false (what the Laravel API returned)
  typeCast: (f, next) => (f.type === 'TINY' && f.length === 1 ? (v => (v === null ? null : v === '1'))(f.string()) : next()),
});

const app = express();
app.use(cors(), express.json({ limit: '5mb' }));
const api = express.Router();
app.use('/api', api);

// ---------- helpers ----------
const q = async (sql, p = []) => (await db.query(sql, p))[0];
const one = async (sql, p = []) => (await q(sql, p))[0] || null;
const ok = (res, data, extra = {}, code = 200) => res.status(code).json({ success: true, ...(data !== undefined && { data }), ...extra });
const fail = (res, code, message, extra = {}) => res.status(code).json({ success: false, message, ...extra });
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const group = (rows, key) => rows.reduce((m, r) => ((m[r[key]] ||= []).push(r), m), {});
const now = () => new Date();
const publicUser = u => ({ id: u.id, name: u.name, email: u.email, role: u.role, is_active: u.is_active });

// Laravel-style 422: { message, errors: { field: [msg] } }
function validate(res, body, rules) {
  const errors = {};
  for (const [field, rule] of Object.entries(rules)) {
    const v = body[field], empty = v === undefined || v === null || v === '';
    const add = m => (errors[field] ||= []).push(m);
    if (empty) { if (rule.required) add(`The ${field} field is required.`); continue; }
    if (rule.email && !/^\S+@\S+\.\S+$/.test(v)) add(`The ${field} field must be a valid email address.`);
    if (rule.min && String(v).length < rule.min && typeof v === 'string') add(`The ${field} field must be at least ${rule.min} characters.`);
    if (rule.in && !rule.in.includes(v)) add(`The selected ${field} is invalid.`);
    if (rule.int !== undefined) {
      const n = Number(v);
      if (!Number.isInteger(n)) add(`The ${field} field must be an integer.`);
      else if ((rule.int.min !== undefined && n < rule.int.min) || (rule.int.max !== undefined && n > rule.int.max))
        add(`The ${field} field must be between ${rule.int.min} and ${rule.int.max}.`);
    }
  }
  if (!Object.keys(errors).length) return true;
  res.status(422).json({ message: Object.values(errors)[0][0], errors });
  return false;
}

// Laravel-style paginator response block
async function paginate(req, sql, params, countSql, defPer) {
  const per = Math.max(1, parseInt(req.query.per_page) || defPer), page = Math.max(1, parseInt(req.query.page) || 1);
  const total = (await one(countSql, params)).n;
  const rows = await q(`${sql} LIMIT ? OFFSET ?`, [...params, per, (page - 1) * per]);
  const last = Math.max(1, Math.ceil(total / per));
  return { rows, pagination: {
    current_page: page, last_page: last, per_page: per, total,
    from: rows.length ? (page - 1) * per + 1 : null, to: rows.length ? (page - 1) * per + rows.length : null,
    has_more_pages: page < last } };
}

// ---------- auth (Sanctum-compatible tokens: "id|plain", sha256 stored in personal_access_tokens) ----------
async function newToken(userId) {
  const plain = crypto.randomBytes(20).toString('hex');
  const [r] = await db.query(
    `INSERT INTO personal_access_tokens (tokenable_type, tokenable_id, name, token, abilities, created_at, updated_at)
     VALUES ('App\\\\Models\\\\User', ?, 'auth-token', ?, '["*"]', ?, ?)`,
    [userId, crypto.createHash('sha256').update(plain).digest('hex'), now(), now()]);
  return `${r.insertId}|${plain}`;
}

const auth = wrap(async (req, res, next) => {
  const [id, plain] = (req.headers.authorization || '').replace(/^Bearer\s+/i, '').split('|');
  const unauth = () => res.status(401).json({ message: 'Unauthenticated.' });
  if (!id || !plain) return unauth();
  const t = await one('SELECT * FROM personal_access_tokens WHERE id = ?', [id]);
  const hash = crypto.createHash('sha256').update(plain).digest('hex');
  if (!t || t.token !== hash || (t.expires_at && t.expires_at < now())) return unauth();
  const user = await one('SELECT * FROM users WHERE id = ?', [t.tokenable_id]);
  if (!user) return unauth();
  q('UPDATE personal_access_tokens SET last_used_at = ? WHERE id = ?', [now(), t.id]);
  req.user = user; req.tokenId = t.id;
  next();
});

api.post('/auth/register', wrap(async (req, res) => {
  const b = req.body;
  if (!validate(res, b, { name: { required: 1 }, email: { required: 1, email: 1 }, password: { required: 1, min: 8 }, role: { required: 1, in: ['student', 'teacher'] } })) return;
  if (await one('SELECT id FROM users WHERE email = ?', [b.email]))
    return res.status(422).json({ message: 'The email has already been taken.', errors: { email: ['The email has already been taken.'] } });
  const [r] = await db.query('INSERT INTO users (name, email, password_hash, role, is_active, created_at, updated_at) VALUES (?,?,?,?,1,?,?)',
    [b.name, b.email, bcrypt.hashSync(b.password, 12), b.role, now(), now()]);
  const user = await one('SELECT * FROM users WHERE id = ?', [r.insertId]);
  res.status(201).json({ message: 'Registration successful', user: publicUser(user), token: await newToken(user.id) });
}));

api.post('/auth/login', wrap(async (req, res) => {
  const { email, password } = req.body;
  if (!validate(res, req.body, { email: { required: 1, email: 1 }, password: { required: 1 } })) return;
  const user = await one('SELECT * FROM users WHERE email = ? AND is_active = 1', [email]);
  if (!user || !bcrypt.compareSync(password, user.password_hash))
    return res.status(422).json({ message: 'The provided credentials are incorrect.', errors: { email: ['The provided credentials are incorrect.'] } });
  await q('DELETE FROM personal_access_tokens WHERE tokenable_id = ?', [user.id]);
  res.json({ message: 'Login successful', user: publicUser(user), token: await newToken(user.id) });
}));

api.post('/auth/logout', auth, wrap(async (req, res) => {
  await q('DELETE FROM personal_access_tokens WHERE id = ?', [req.tokenId]);
  res.json({ message: 'Logged out successfully' });
}));
api.get('/auth/me', auth, (req, res) => res.json({ user: publicUser(req.user) }));
api.get('/user', auth, (req, res) => res.json(publicUser(req.user)));

api.post('/auth/refresh', auth, wrap(async (req, res) => {
  await q('DELETE FROM personal_access_tokens WHERE id = ?', [req.tokenId]);
  res.json({ message: 'Token refreshed successfully', token: await newToken(req.user.id) });
}));

api.put('/auth/profile', auth, wrap(async (req, res) => {
  const { name, email } = req.body;
  if (!validate(res, req.body, { email: { email: 1 } })) return;
  if (email && await one('SELECT id FROM users WHERE email = ? AND id <> ?', [email, req.user.id]))
    return res.status(422).json({ message: 'The email has already been taken.', errors: { email: ['The email has already been taken.'] } });
  await q('UPDATE users SET name = COALESCE(?, name), email = COALESCE(?, email), updated_at = ? WHERE id = ?', [name ?? null, email ?? null, now(), req.user.id]);
  const user = await one('SELECT * FROM users WHERE id = ?', [req.user.id]);
  res.json({ success: true, message: 'Profile updated successfully', user: publicUser(user) });
}));

api.put('/auth/password', auth, wrap(async (req, res) => {
  const { current_password, new_password, confirm_password } = req.body;
  if (!validate(res, req.body, { current_password: { required: 1 }, new_password: { required: 1, min: 8 }, confirm_password: { required: 1 } })) return;
  if (confirm_password !== new_password)
    return res.status(422).json({ message: 'The confirm password field must match new password.', errors: { confirm_password: ['The confirm password field must match new password.'] } });
  if (!bcrypt.compareSync(current_password, req.user.password_hash)) return fail(res, 400, 'Current password is incorrect');
  await q('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?', [bcrypt.hashSync(new_password, 12), now(), req.user.id]);
  res.json({ success: true, message: 'Password updated successfully' });
}));

// ---------- skill categories / task types ----------
api.get('/skill-categories', wrap(async (req, res) =>
  ok(res, await q('SELECT * FROM skill_categories WHERE is_active = 1 ORDER BY display_order'))));

api.get('/task-types', wrap(async (req, res) => {
  const c = req.query.skill_category_id;
  ok(res, await q(`SELECT * FROM task_types WHERE is_active = 1 ${c ? 'AND skill_category_id = ?' : ''} ORDER BY display_order`, c ? [c] : []));
}));

// ---------- practice tasks ----------
const responseStatus = r => (!r.response_submitted_at ? 'not_started' : r.ai_generated_score !== null || r.teacher_score !== null ? 'completed' : 'in_progress');
const responseOut = r => r && ({
  id: r.id, task_presented_at: r.task_presented_at, response_submitted_at: r.response_submitted_at, student_answer: r.student_answer,
  ai_generated_score: r.ai_generated_score, teacher_score: r.teacher_score, is_correct: r.is_correct, status: responseStatus(r) });

// Adds media_files, task type, and this user's response to a list of practice_tasks rows
async function hydrateTasks(tasks, userId, taskTypeShape) {
  if (!tasks.length) return [];
  const ids = tasks.map(t => t.id);
  const media = group(await q('SELECT * FROM task_media_files WHERE practice_task_id IN (?)', [ids]), 'practice_task_id');
  const resp = Object.fromEntries((await q('SELECT * FROM student_responses WHERE user_id = ? AND practice_task_id IN (?)', [userId, ids])).map(r => [r.practice_task_id, r]));
  const types = Object.fromEntries((await q('SELECT * FROM task_types WHERE id IN (?)', [[...new Set(tasks.map(t => t.task_type_id))]])).map(t => [t.id, t]));
  return tasks.map(t => ({
    id: t.id, task_content: t.task_content, primary_media_url: t.primary_media_url, answer_options: t.answer_options,
    expected_answer: t.expected_answer, supports_ai_scoring: t.supports_ai_scoring,
    task_type: taskTypeShape === 'object' ? { id: types[t.task_type_id].id, task_name: types[t.task_type_id].task_name } : types[t.task_type_id].task_name,
    media_files: media[t.id] || [], student_response: responseOut(resp[t.id]) }));
}

api.get('/practice-tasks', auth, wrap(async (req, res) => {
  const typeId = req.query.task_type_id;
  if (!typeId) return fail(res, 400, 'Task type ID is required');
  const { rows, pagination } = await paginate(req, 'SELECT * FROM practice_tasks WHERE task_type_id = ?', [typeId],
    'SELECT COUNT(*) n FROM practice_tasks WHERE task_type_id = ?', 10);
  ok(res, await hydrateTasks(rows, req.user.id), { pagination });
}));

api.get('/practice-tasks/:typeId/task/:taskId', auth, wrap(async (req, res) => {
  const { typeId, taskId } = req.params;
  const task = await one('SELECT * FROM practice_tasks WHERE id = ? AND task_type_id = ?', [taskId, typeId]);
  if (!task) return res.status(404).json({ message: 'No query results for model [App\\Models\\PracticeTask].' });
  const [data] = await hydrateTasks([task], req.user.id);
  const total = (await one('SELECT COUNT(*) n FROM practice_tasks WHERE task_type_id = ?', [typeId])).n;
  const pos = (await one('SELECT COUNT(*) n FROM practice_tasks WHERE task_type_id = ? AND id <= ?', [typeId, taskId])).n;
  const prev = await one('SELECT id FROM practice_tasks WHERE task_type_id = ? AND id < ? ORDER BY id DESC LIMIT 1', [typeId, taskId]);
  const next = await one('SELECT id FROM practice_tasks WHERE task_type_id = ? AND id > ? ORDER BY id ASC LIMIT 1', [typeId, taskId]);
  data.navigation = { previous_task_id: prev?.id ?? null, next_task_id: next?.id ?? null, current_position: pos, total_tasks: total, is_first: pos === 1, is_last: pos === total };
  ok(res, data);
}));

api.post('/practice-tasks/random', auth, wrap(async (req, res) => {
  if (!validate(res, req.body, { count: { required: 1, int: { min: 1, max: 20 } }, task_types: { in: ['all', 'speaking', 'writing', 'reading', 'listening'] } })) return;
  const count = +req.body.count, types = req.body.task_types || 'all';
  const tasks = await q(`SELECT pt.* FROM practice_tasks pt
    ${types === 'all' ? '' : 'JOIN task_types tt ON tt.id = pt.task_type_id JOIN skill_categories sc ON sc.id = tt.skill_category_id WHERE sc.category_name = ?'}
    ORDER BY RAND() LIMIT ?`, types === 'all' ? [count] : [types, count]);
  const data = await hydrateTasks(tasks, req.user.id, 'object');
  ok(res, data, { count: data.length, requested_count: count, task_types: types });
}));

api.post('/practice-tasks/:taskId/submit', auth, wrap(async (req, res) => {
  if (!validate(res, req.body, { answer: { required: 1 } })) return;
  const { taskId } = req.params;
  if (!await one('SELECT id FROM practice_tasks WHERE id = ?', [taskId])) return res.status(404).json({ message: 'No query results for model [App\\Models\\PracticeTask].' });
  const ex = await one('SELECT id FROM student_responses WHERE user_id = ? AND practice_task_id = ?', [req.user.id, taskId]);
  const t = now();
  if (ex) await q('UPDATE student_responses SET student_answer=?, response_submitted_at=?, task_presented_at=?, ai_generated_score=NULL, teacher_score=NULL, is_correct=NULL, updated_at=? WHERE id=?', [req.body.answer, t, t, t, ex.id]);
  else await q('INSERT INTO student_responses (user_id, practice_task_id, student_answer, response_submitted_at, task_presented_at, created_at, updated_at) VALUES (?,?,?,?,?,?,?)', [req.user.id, taskId, req.body.answer, t, t, t, t]);
  ok(res, await one('SELECT * FROM student_responses WHERE user_id = ? AND practice_task_id = ?', [req.user.id, taskId]), { message: 'Answer submitted successfully' });
}));

api.get('/practice-tasks/:taskId/ai-score', auth, wrap(async (req, res) => {
  const task = await one('SELECT * FROM practice_tasks WHERE id = ?', [req.params.taskId]);
  if (!task) return res.status(404).json({ message: 'No query results for model [App\\Models\\PracticeTask].' });
  if (!task.supports_ai_scoring) return fail(res, 400, 'AI scoring is not supported for this task type');
  const r = await one('SELECT * FROM student_responses WHERE user_id = ? AND practice_task_id = ?', [req.user.id, task.id]);
  if (!r || !r.student_answer) return fail(res, 400, 'No answer found to score');
  // Placeholder scoring (same heuristic as before) — swap for a real AI call here.
  const score = Math.min(Math.max(70 + Math.min(r.student_answer.length / 10, 10) + 5 + (Math.floor(Math.random() * 11) - 5), 0), 90);
  await q('UPDATE student_responses SET ai_generated_score = ?, updated_at = ? WHERE id = ?', [score, now(), r.id]);
  res.json({ success: true, score, message: 'AI score generated successfully' });
}));

// ---------- vocabulary ----------
const WORD_SEARCH = '(word LIKE ? OR definition LIKE ?)';

api.get('/vocabulary-books/filters', auth, wrap(async (req, res) => {
  const col = async (t, c) => (await q(`SELECT DISTINCT ${c} v FROM ${t} WHERE is_active = 1`)).map(r => r.v);
  ok(res, { categories: await col('vocabulary_books', 'category'), levels: await col('vocabulary_books', 'level'),
    parts_of_speech: (await col('vocabulary_words', 'part_of_speech')).filter(Boolean) });
}));

api.get('/vocabulary-books/search/words', auth, wrap(async (req, res) => {
  const s = req.query.search;
  if (!s) return fail(res, 400, 'Search term is required');
  const like = `%${s}%`;
  const { rows, pagination } = await paginate(req, `SELECT * FROM vocabulary_words WHERE is_active = 1 AND ${WORD_SEARCH} ORDER BY word ASC`, [like, like],
    `SELECT COUNT(*) n FROM vocabulary_words WHERE is_active = 1 AND ${WORD_SEARCH}`, 20);
  const books = Object.fromEntries((await q('SELECT * FROM vocabulary_books WHERE id IN (?)', [rows.length ? [...new Set(rows.map(r => r.vocabulary_book_id))] : [0]])).map(b => [b.id, b]));
  ok(res, rows.map(w => ({ ...w, vocabulary_book: books[w.vocabulary_book_id] })), { pagination });
}));

api.get('/vocabulary-books', auth, wrap(async (req, res) => {
  const { category, level } = req.query;
  const where = ['is_active = 1', category && 'category = ?', level && 'level = ?'].filter(Boolean).join(' AND ');
  const params = [category, level].filter(Boolean);
  const { rows, pagination } = await paginate(req, `SELECT * FROM vocabulary_books WHERE ${where}`, params, `SELECT COUNT(*) n FROM vocabulary_books WHERE ${where}`, 10);
  const words = group(rows.length ? await q('SELECT * FROM vocabulary_words WHERE is_active = 1 AND vocabulary_book_id IN (?)', [rows.map(b => b.id)]) : [], 'vocabulary_book_id');
  ok(res, rows.map(b => ({ ...b, active_vocabulary_words: words[b.id] || [] })), { pagination });
}));

api.get('/vocabulary-books/:id', auth, wrap(async (req, res) => {
  const b = await one('SELECT * FROM vocabulary_books WHERE id = ? AND is_active = 1', [req.params.id]);
  if (!b) return res.status(404).json({ message: 'No query results for model [App\\Models\\VocabularyBook].' });
  ok(res, { ...b, active_vocabulary_words: await q('SELECT * FROM vocabulary_words WHERE vocabulary_book_id = ? AND is_active = 1 ORDER BY word ASC', [b.id]) });
}));

api.get('/vocabulary-books/:bookId/words', auth, wrap(async (req, res) => {
  const { search, difficulty, part_of_speech } = req.query;
  const where = ['vocabulary_book_id = ?', 'is_active = 1', search && WORD_SEARCH, difficulty && 'difficulty_level = ?', part_of_speech && 'part_of_speech = ?'].filter(Boolean).join(' AND ');
  const params = [req.params.bookId, ...(search ? [`%${search}%`, `%${search}%`] : []), ...[difficulty, part_of_speech].filter(Boolean)];
  const { rows, pagination } = await paginate(req, `SELECT * FROM vocabulary_words WHERE ${where} ORDER BY word ASC`, params, `SELECT COUNT(*) n FROM vocabulary_words WHERE ${where}`, 20);
  ok(res, rows, { pagination });
}));

// ---------- courses ----------
const courseList = (extra, param) => wrap(async (req, res) => {
  const f = { category: req.query.category, level: req.query.level, ...(param ? { [param]: req.params[param] } : {}) };
  const keys = Object.keys(f).filter(k => f[k]);
  ok(res, await q(`SELECT * FROM courses WHERE is_active = 1 ${keys.map(k => `AND ${k} = ?`).join(' ')}`, keys.map(k => f[k])));
});
api.get('/courses', courseList());
api.get('/courses/category/:category', courseList(null, 'category'));
api.get('/courses/level/:level', courseList(null, 'level'));
api.get('/courses/:id', wrap(async (req, res) => {
  const c = await one('SELECT * FROM courses WHERE id = ?', [req.params.id]);
  if (!c) return res.status(404).json({ message: 'No query results for model [App\\Models\\Course].' });
  ok(res, c);
}));

// my-courses: not authenticated in the old API; uses ?user_id= (default 1)
const myCourses = (cond, cols = 'mc.*') => wrap(async (req, res) => {
  const rows = await q(`SELECT ${cols} FROM my_courses mc WHERE mc.user_id = ? AND ${cond}`, [req.query.user_id ?? req.body?.user_id ?? 1]);
  const courses = Object.fromEntries((rows.length ? await q('SELECT * FROM courses WHERE id IN (?)', [[...new Set(rows.map(r => r.course_id))]]) : []).map(c => [c.id, c]));
  ok(res, rows.map(r => ({ ...r, course: courses[r.course_id] || null })));
});
api.get('/my-courses', myCourses('mc.is_active = 1'));
api.get('/my-courses/progress', myCourses('mc.is_active = 1', 'mc.course_id, mc.progress_percentage, mc.completed_at'));
api.get('/my-courses/completed', myCourses('mc.completed_at IS NOT NULL'));
api.get('/my-courses/in-progress', myCourses('mc.completed_at IS NULL AND mc.progress_percentage > 0'));

// ---------- mock tests ----------
async function hydrateMockTests(tests, withTasks) {
  if (!tests.length) return [];
  const ids = tests.map(t => t.id);
  const cats = group(await q(`SELECT sc.*, m.mock_test_id AS pivot_mock_test_id FROM skill_categories sc JOIN mock_test_skill_category m ON m.skill_category_id = sc.id WHERE m.mock_test_id IN (?)`, [ids]), 'pivot_mock_test_id');
  let tasks = {};
  if (withTasks) {
    const rows = await q(`SELECT pt.*, m.mock_test_id, m.display_order AS pivot_display_order FROM practice_tasks pt JOIN mock_test_practice_task m ON m.practice_task_id = pt.id WHERE m.mock_test_id IN (?) ORDER BY m.display_order`, [ids]);
    const types = Object.fromEntries((rows.length ? await q('SELECT * FROM task_types WHERE id IN (?)', [[...new Set(rows.map(r => r.task_type_id))]]) : []).map(t => [t.id, t]));
    tasks = group(rows.map(({ mock_test_id, pivot_display_order, ...t }) => ({ ...t, mock_test_id, task_type: types[t.task_type_id], pivot: { mock_test_id, practice_task_id: t.id, display_order: pivot_display_order } })), 'mock_test_id');
  }
  return tests.map(t => ({
    ...t,
    skill_categories: (cats[t.id] || []).map(({ pivot_mock_test_id, ...c }) => ({ ...c, pivot: { mock_test_id: t.id, skill_category_id: c.id } })),
    ...(withTasks && { practice_tasks: (tasks[t.id] || []).map(({ mock_test_id, ...x }) => x) }) }));
}

api.get('/mock-tests/skill-category/:catId', wrap(async (req, res) =>
  ok(res, await hydrateMockTests(await q(`SELECT mt.* FROM mock_tests mt WHERE mt.is_active = 1 AND mt.test_type = 'section'
    AND EXISTS (SELECT 1 FROM mock_test_skill_category m WHERE m.mock_test_id = mt.id AND m.skill_category_id = ?) ORDER BY mt.display_order`, [req.params.catId])))));

api.get('/mock-tests', wrap(async (req, res) => {
  const { test_type, skill_category_id } = req.query;
  const tests = await q(`SELECT mt.* FROM mock_tests mt WHERE mt.is_active = 1 ${test_type ? 'AND mt.test_type = ?' : ''}
    ${skill_category_id ? 'AND EXISTS (SELECT 1 FROM mock_test_skill_category m WHERE m.mock_test_id = mt.id AND m.skill_category_id = ?)' : ''} ORDER BY mt.display_order`,
    [test_type, skill_category_id].filter(Boolean));
  ok(res, await hydrateMockTests(tests));
}));

api.get('/mock-tests/:id', wrap(async (req, res) => {
  const t = await one('SELECT * FROM mock_tests WHERE id = ? AND is_active = 1', [req.params.id]);
  if (!t) return fail(res, 404, 'Mock test not found');
  ok(res, (await hydrateMockTests([t], true))[0]);
}));

// ---------- guide topics ----------
const SECTIONS = ['pte-guide', 'speaking', 'writing', 'reading', 'listening'];
const topics = section => q('SELECT * FROM guide_topics WHERE section = ? AND is_active = 1 ORDER BY topic_number', [section]);
const noTopic = res => res.status(404).json({ message: 'No query results for model [App\\Models\\GuideTopic].' });

api.get('/guide-topics/sections', auth, wrap(async (req, res) =>
  ok(res, Object.fromEntries(await Promise.all(SECTIONS.map(async s => [s, await topics(s)]))))));
api.get('/guide-topics/section/:section', auth, wrap(async (req, res) => ok(res, await topics(req.params.section))));
api.get('/guide-topics/topic/:n', auth, wrap(async (req, res) => {
  const t = await one('SELECT * FROM guide_topics WHERE topic_number = ? AND is_active = 1', [req.params.n]);
  t ? ok(res, t) : fail(res, 404, 'Topic not found');
}));
api.get('/guide-topics/:id', auth, wrap(async (req, res) => {
  const t = await one('SELECT * FROM guide_topics WHERE id = ?', [req.params.id]);
  t ? ok(res, t) : noTopic(res);
}));
api.post('/guide-topics', auth, wrap(async (req, res) => {
  const b = req.body;
  if (!validate(res, b, { section: { required: 1, in: SECTIONS }, topic_number: { required: 1, int: { min: 1, max: 1e9 } }, title: { required: 1 }, content: { required: 1 } })) return;
  if (await one('SELECT id FROM guide_topics WHERE section = ? AND topic_number = ?', [b.section, b.topic_number]))
    return fail(res, 409, 'Topic with this number already exists in this section');
  const [r] = await db.query('INSERT INTO guide_topics (section, topic_number, title, content, is_active, created_at, updated_at) VALUES (?,?,?,?,?,?,?)',
    [b.section, b.topic_number, b.title, b.content, b.is_active ?? true, now(), now()]);
  ok(res, await one('SELECT * FROM guide_topics WHERE id = ?', [r.insertId]), { message: 'Topic created successfully' }, 201);
}));
api.put('/guide-topics/:id', auth, wrap(async (req, res) => {
  if (!await one('SELECT id FROM guide_topics WHERE id = ?', [req.params.id])) return noTopic(res);
  const b = req.body;
  await q('UPDATE guide_topics SET title = COALESCE(?, title), content = COALESCE(?, content), is_active = COALESCE(?, is_active), updated_at = ? WHERE id = ?',
    [b.title ?? null, b.content ?? null, b.is_active ?? null, now(), req.params.id]);
  ok(res, await one('SELECT * FROM guide_topics WHERE id = ?', [req.params.id]), { message: 'Topic updated successfully' });
}));
api.delete('/guide-topics/:id', auth, wrap(async (req, res) => {
  const [r] = await db.query('DELETE FROM guide_topics WHERE id = ?', [req.params.id]);
  r.affectedRows ? res.json({ success: true, message: 'Topic deleted successfully' }) : noTopic(res);
}));

// ---------- notifications ----------
const ownNote = (req) => one('SELECT * FROM notifications WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
const noNote = res => res.status(404).json({ message: 'No query results for model [App\\Models\\Notification].' });

api.get('/notifications', auth, wrap(async (req, res) => {
  const { type, is_read } = req.query;
  const where = ['user_id = ?', type && 'type = ?', is_read !== undefined && 'is_read = ?'].filter(Boolean).join(' AND ');
  const params = [req.user.id, ...(type ? [type] : []), ...(is_read !== undefined ? [['0', 'false', ''].includes(is_read) ? 0 : 1] : [])];
  const { rows, pagination } = await paginate(req, `SELECT * FROM notifications WHERE ${where} ORDER BY created_at DESC`, params, `SELECT COUNT(*) n FROM notifications WHERE ${where}`, 20);
  ok(res, rows, { pagination });
}));
api.get('/notifications/unread-count', auth, wrap(async (req, res) =>
  ok(res, { unread_count: (await one('SELECT COUNT(*) n FROM notifications WHERE user_id = ? AND is_read = 0', [req.user.id])).n })));
api.put('/notifications/mark-all-as-read', auth, wrap(async (req, res) => {
  await q('UPDATE notifications SET is_read = 1, read_at = ?, updated_at = ? WHERE user_id = ? AND is_read = 0', [now(), now(), req.user.id]);
  ok(res, undefined, { message: 'All notifications marked as read' });
}));
api.put('/notifications/:id/mark-as-read', auth, wrap(async (req, res) => {
  if (!await ownNote(req)) return noNote(res);
  await q('UPDATE notifications SET is_read = 1, read_at = ?, updated_at = ? WHERE id = ?', [now(), now(), req.params.id]);
  ok(res, undefined, { message: 'Notification marked as read' });
}));
api.delete('/notifications/:id', auth, wrap(async (req, res) => {
  if (!await ownNote(req)) return noNote(res);
  await q('DELETE FROM notifications WHERE id = ?', [req.params.id]);
  ok(res, undefined, { message: 'Notification deleted' });
}));
api.post('/notifications', auth, wrap(async (req, res) => {
  const b = req.body;
  if (!validate(res, b, { user_id: { required: 1, int: { min: 1, max: 1e12 } }, type: { required: 1, in: ['general', 'achievement', 'reminder', 'system'] }, title: { required: 1 }, message: { required: 1 } })) return;
  if (!await one('SELECT id FROM users WHERE id = ?', [b.user_id])) return res.status(422).json({ message: 'The selected user id is invalid.', errors: { user_id: ['The selected user id is invalid.'] } });
  const [r] = await db.query('INSERT INTO notifications (user_id, type, title, message, data, is_read, created_at, updated_at) VALUES (?,?,?,?,?,0,?,?)',
    [b.user_id, b.type, b.title, b.message, b.data ? JSON.stringify(b.data) : null, now(), now()]);
  ok(res, await one('SELECT * FROM notifications WHERE id = ?', [r.insertId]), { message: 'Notification created successfully' }, 201);
}));

// ---------- target tracker ----------
const activeTracker = uid => one('SELECT * FROM target_trackers WHERE user_id = ? AND is_active = 1 ORDER BY id DESC LIMIT 1', [uid]);
const noTracker = res => fail(res, 404, 'No active target tracker found');
const TARGETS = ['overall', 'speaking', 'writing', 'reading', 'listening'];

api.get('/target-tracker', auth, wrap(async (req, res) => {
  const t = await activeTracker(req.user.id);
  t ? ok(res, t) : ok(res, null, { message: 'No active target tracker found' });
}));
api.post('/target-tracker', auth, wrap(async (req, res) => {
  const b = req.body, rules = { exam_date: { required: 1 }, ...Object.fromEntries(TARGETS.map(k => [`${k}_target`, { required: 1, int: { min: 1, max: 90 } }])) };
  const errs = {};
  const fake = { status: () => ({ json: e => Object.assign(errs, e.errors) }) };
  validate(fake, b, rules);
  const d = new Date(b.exam_date);
  if (!errs.exam_date && (isNaN(d) || d <= new Date(new Date().setHours(23, 59, 59, 999)))) errs.exam_date = ['The exam date field must be a date after today.'];
  if (Object.keys(errs).length) return fail(res, 422, 'Validation failed', { errors: errs });
  await q('UPDATE target_trackers SET is_active = 0 WHERE user_id = ? AND is_active = 1', [req.user.id]);
  const [r] = await db.query(`INSERT INTO target_trackers (user_id, exam_date, ${TARGETS.map(k => `${k}_target`).join(', ')}, is_active, created_at, updated_at) VALUES (?,?,${TARGETS.map(() => '?').join(',')},1,?,?)`,
    [req.user.id, b.exam_date, ...TARGETS.map(k => b[`${k}_target`]), now(), now()]);
  ok(res, await one('SELECT * FROM target_trackers WHERE id = ?', [r.insertId]), { message: 'Target tracker created successfully' });
}));
api.put('/target-tracker/scores', auth, wrap(async (req, res) => {
  const t = await activeTracker(req.user.id);
  if (!t) return noTracker(res);
  const cols = TARGETS.map(k => `${k}_current`).filter(c => req.body[c] !== undefined);
  const bad = cols.filter(c => !Number.isInteger(+req.body[c]) || req.body[c] < 0 || req.body[c] > 90);
  if (bad.length) return fail(res, 422, 'Validation failed', { errors: Object.fromEntries(bad.map(c => [c, [`The ${c} field must be between 0 and 90.`]])) });
  if (cols.length) await q(`UPDATE target_trackers SET ${cols.map(c => `${c} = ?`).join(', ')}, updated_at = ? WHERE id = ?`, [...cols.map(c => +req.body[c]), now(), t.id]);
  ok(res, await one('SELECT * FROM target_trackers WHERE id = ?', [t.id]), { message: 'Scores updated successfully' });
}));
api.delete('/target-tracker', auth, wrap(async (req, res) => {
  const t = await activeTracker(req.user.id);
  if (!t) return noTracker(res);
  await q('DELETE FROM target_trackers WHERE id = ?', [t.id]);
  ok(res, undefined, { message: 'Target tracker deleted successfully' });
}));

// ---------- video courses ----------
const notCourse = res => fail(res, 404, 'Video course not found');
const courseVideos = async (courseId) => {
  const videos = await q('SELECT * FROM course_videos WHERE video_course_id = ? AND is_active = 1 ORDER BY display_order', [courseId]);
  const types = Object.fromEntries((videos.length ? await q('SELECT * FROM task_types WHERE id IN (?)', [[...new Set(videos.map(v => v.task_type_id).filter(Boolean))].concat(0)]) : []).map(t => [t.id, t]));
  return videos.map(v => ({ ...v, task_type: types[v.task_type_id] || null }));
};

api.get('/video-courses', wrap(async (req, res) => ok(res, await q('SELECT * FROM video_courses WHERE is_active = 1 ORDER BY display_order'))));
api.get('/video-courses/first-grouped-by-task-type', wrap(async (req, res) => {
  const c = await one('SELECT * FROM video_courses WHERE is_active = 1 ORDER BY display_order LIMIT 1');
  if (!c) return fail(res, 404, 'No video courses found');
  const groups = Object.values(group(await courseVideos(c.id), 'task_type_id')).map(vs => ({ task_type: vs[0].task_type, videos: vs }));
  ok(res, { course: c, videos_grouped_by_task_type: groups });
}));
api.get('/video-courses/:id', wrap(async (req, res) => {
  const c = await one('SELECT * FROM video_courses WHERE id = ? AND is_active = 1', [req.params.id]);
  c ? ok(res, { ...c, active_course_videos: await courseVideos(c.id) }) : notCourse(res);
}));
api.get('/video-courses/:id/videos', wrap(async (req, res) => {
  const c = await one('SELECT * FROM video_courses WHERE id = ? AND is_active = 1', [req.params.id]);
  c ? ok(res, { course: c, videos: await courseVideos(c.id) }) : notCourse(res);
}));
api.get('/video-courses/:id/videos/:videoId', wrap(async (req, res) => {
  const v = await one('SELECT * FROM course_videos WHERE id = ? AND video_course_id = ? AND is_active = 1', [req.params.videoId, req.params.id]);
  if (!v) return fail(res, 404, 'Video not found');
  ok(res, { ...v, video_course: await one('SELECT * FROM video_courses WHERE id = ?', [v.video_course_id]),
    task_type: v.task_type_id ? await one('SELECT * FROM task_types WHERE id = ?', [v.task_type_id]) : null });
}));

// ---------- errors / start ----------
api.use((req, res) => res.status(404).json({ message: 'Not found.' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Server error' : err.message });
});

app.listen(process.env.PORT || 8000, () => console.log(`API on http://localhost:${process.env.PORT || 8000}/api`));
