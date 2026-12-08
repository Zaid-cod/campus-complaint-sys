require('dotenv').config();

const base = process.env.API_URL || `http://localhost:${process.env.PORT || 5000}/api`;
const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;

const results = [];

const call = async (method, path, token, body) => {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
};

const check = (name, condition) => {
  results.push({ name, passed: Boolean(condition) });
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${name}`);
};

const run = async () => {
  if (!adminEmail || !adminPassword) {
    console.error('ADMIN_EMAIL and ADMIN_PASSWORD must be set');
    process.exit(1);
  }

  const suffix = Date.now().toString(36);
  const studentA = { name: 'Check Student A', email: `check.a.${suffix}@campus.test`, password: 'Passw0rd!234' };
  const studentB = { name: 'Check Student B', email: `check.b.${suffix}@campus.test`, password: 'Passw0rd!234' };

  let res = await call('POST', '/auth/register', null, studentA);
  check('POST /auth/register creates student', res.status === 201 && res.data.token && res.data.user.role === 'student');
  check('POST /auth/register hides passwordHash', res.data.user && res.data.user.passwordHash === undefined);
  const tokenA = res.data.token;

  res = await call('POST', '/auth/register', null, studentA);
  check('POST /auth/register rejects duplicate email', res.status === 409);

  res = await call('POST', '/auth/register', null, { ...studentB, role: 'admin' });
  check('POST /auth/register ignores role escalation', res.status === 201 && res.data.user.role === 'student');
  const tokenB = res.data.token;

  res = await call('POST', '/auth/login', null, { email: studentA.email, password: studentA.password });
  check('POST /auth/login accepts valid credentials', res.status === 200 && Boolean(res.data.token));

  res = await call('POST', '/auth/login', null, { email: studentA.email, password: 'wrong-password' });
  check('POST /auth/login rejects wrong password', res.status === 401);

  res = await call('POST', '/auth/login', null, { email: adminEmail, password: adminPassword });
  check('POST /auth/login accepts admin', res.status === 200 && res.data.user.role === 'admin');
  const tokenAdmin = res.data.token;

  res = await call('POST', '/complaints', null, { category: 'Electricity', description: 'No power in lab' });
  check('POST /complaints requires token', res.status === 401);

  res = await call('POST', '/complaints', tokenA, { category: 'Invalid', description: 'x' });
  check('POST /complaints rejects invalid category', res.status === 400);

  res = await call('POST', '/complaints', tokenA, {
    category: 'Electricity',
    description: 'Power outage in computer lab',
    details: 'Block C, Lab 4'
  });
  check(
    'POST /complaints creates Pending complaint with trackingId',
    res.status === 201 && res.data.complaint.status === 'Pending' && /^CMP-/.test(res.data.complaint.trackingId)
  );
  const complaintId = res.data.complaint._id;

  res = await call('GET', '/complaints/mine', tokenA);
  check('GET /complaints/mine lists own complaint', res.status === 200 && res.data.complaints.some((c) => c._id === complaintId));

  res = await call('GET', '/complaints/mine', tokenB);
  check('GET /complaints/mine hides other students complaints', res.status === 200 && !res.data.complaints.some((c) => c._id === complaintId));

  res = await call('GET', `/complaints/mine/${complaintId}`, tokenB);
  check('GET /complaints/mine/:id blocks non-owner', res.status === 404);

  res = await call('GET', '/complaints', tokenA);
  check('GET /complaints denies student', res.status === 403);

  res = await call('GET', '/dashboard/stats', tokenA);
  check('GET /dashboard/stats denies student', res.status === 403);

  res = await call('GET', '/dashboard/stats', null);
  check('GET /dashboard/stats requires token', res.status === 401);

  res = await call('POST', `/complaints/mine/${complaintId}/feedback`, tokenA, { rating: 5, comment: 'Fast' });
  check('POST /complaints/mine/:id/feedback blocked while Pending', res.status === 400);

  res = await call('PATCH', `/complaints/${complaintId}`, tokenA, { status: 'Resolved' });
  check('PATCH /complaints/:id denies student', res.status === 403);

  res = await call('PATCH', `/complaints/${complaintId}`, tokenAdmin, { status: 'Closed' });
  check('PATCH /complaints/:id rejects invalid status', res.status === 400);

  res = await call('GET', '/dashboard/staff', tokenAdmin);
  check('GET /dashboard/staff lists staff', res.status === 200 && res.data.staff.length > 0);
  const staffId = res.data.staff[0]._id;

  res = await call('PATCH', `/complaints/${complaintId}`, tokenAdmin, { status: 'In Progress', assignedTo: staffId });
  check(
    'PATCH /complaints/:id sets In Progress and assignee',
    res.status === 200 && res.data.complaint.status === 'In Progress' && res.data.complaint.assignedTo._id === staffId
  );

  res = await call('PATCH', `/complaints/${complaintId}`, tokenAdmin, {
    status: 'Resolved',
    resolutionNotes: 'Circuit breaker replaced'
  });
  check(
    'PATCH /complaints/:id sets Resolved with notes',
    res.status === 200 && res.data.complaint.status === 'Resolved' && res.data.complaint.resolutionNotes === 'Circuit breaker replaced'
  );

  res = await call('GET', '/complaints?status=Resolved', tokenAdmin);
  check('GET /complaints filters by status', res.status === 200 && res.data.complaints.some((c) => c._id === complaintId));

  res = await call('GET', '/complaints?category=Electricity', tokenAdmin);
  check('GET /complaints filters by category', res.status === 200 && res.data.complaints.every((c) => c.category === 'Electricity'));

  res = await call('POST', `/complaints/mine/${complaintId}/feedback`, tokenB, { rating: 5 });
  check('POST /complaints/mine/:id/feedback blocks non-owner', res.status === 404);

  res = await call('POST', `/complaints/mine/${complaintId}/feedback`, tokenA, { rating: 6 });
  check('POST /complaints/mine/:id/feedback rejects invalid rating', res.status === 400);

  res = await call('POST', `/complaints/mine/${complaintId}/feedback`, tokenA, { rating: 5, comment: 'Resolved quickly' });
  check('POST /complaints/mine/:id/feedback accepts owner on Resolved', res.status === 200 && res.data.complaint.feedback.rating === 5);

  res = await call('POST', `/complaints/mine/${complaintId}/feedback`, tokenA, { rating: 4 });
  check('POST /complaints/mine/:id/feedback rejects duplicate', res.status === 409);

  res = await call('GET', '/dashboard/stats', tokenAdmin);
  check(
    'GET /dashboard/stats returns totals and category breakdown',
    res.status === 200 &&
      res.data.total >= 1 &&
      res.data.resolved >= 1 &&
      ['pending', 'inProgress', 'rejected'].every((key) => typeof res.data[key] === 'number') &&
      Array.isArray(res.data.byCategory) &&
      res.data.byCategory.length === 7
  );

  const failed = results.filter((r) => !r.passed);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  process.exit(failed.length ? 1 : 0);
};

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});