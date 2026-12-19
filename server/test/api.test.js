const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const Application = require('../models/Application');
const {
  createApplication,
  deleteApplication,
  applicationScope,
  listApplications,
  updateApplication,
} = require('../controllers/applicationController');
const { register } = require('../controllers/authController');
const {
  createSessionToken,
  requireAuth,
  sessionCookieOptions,
} = require('../middleware/authMiddleware');

const originalSecret = process.env.JWT_SECRET;
process.env.JWT_SECRET = 'test-secret-that-is-not-used-outside-tests';

test.after(() => {
  if (originalSecret === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = originalSecret;
  }
});

function responseRecorder() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test('session tokens are signed and scoped to their user', () => {
  const token = createSessionToken('user-123');
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  assert.equal(decoded.sub, 'user-123');
  assert.equal(sessionCookieOptions().httpOnly, true);
  assert.equal(sessionCookieOptions().sameSite, 'lax');
});

test('auth middleware accepts a valid session cookie and rejects missing sessions', () => {
  const token = createSessionToken('user-123');
  const request = { headers: { cookie: `other=value; interntrack_session=${token}` } };
  const response = responseRecorder();
  let continued = false;
  requireAuth(request, response, () => { continued = true; });
  assert.equal(continued, true);
  assert.equal(request.user.id, 'user-123');

  const unauthorized = responseRecorder();
  requireAuth({ headers: {} }, unauthorized, () => assert.fail('Unauthenticated request continued.'));
  assert.equal(unauthorized.statusCode, 401);

  const invalid = responseRecorder();
  requireAuth({ headers: { cookie: 'interntrack_session=not-a-valid-token' } }, invalid, () => {
    assert.fail('Invalid session continued.');
  });
  assert.equal(invalid.statusCode, 401);
});

test('application scope always includes the authenticated user', () => {
  assert.deepEqual(applicationScope('user-123'), { user: 'user-123' });
  assert.deepEqual(applicationScope('user-123', 'application-456'), {
    _id: 'application-456',
    user: 'user-123',
  });
});

test('registration rejects invalid input before attempting to create an account', async () => {
  const response = responseRecorder();
  await register({ body: { name: ' ', email: 'not-an-email', password: 'short' } }, response);
  assert.equal(response.statusCode, 400);
  assert.match(response.body.message, /name/i);
});

test('application creation always assigns the authenticated owner', async () => {
  const originalCreate = Application.create;
  let receivedValues;
  Application.create = async (values) => {
    receivedValues = values;
    return { _id: '507f1f77bcf86cd799439011', companyName: values.companyName };
  };

  try {
    const response = responseRecorder();
    await createApplication({
      user: { id: 'user-123' },
      body: { companyName: 'Northstar', user: 'attacker-controlled-user' },
    }, response);
    assert.equal(receivedValues.user, 'user-123');
    assert.equal(response.statusCode, 201);
  } finally {
    Application.create = originalCreate;
  }
});

test('application listing applies search and status within the user scope', async () => {
  const originalFind = Application.find;
  let receivedFilter;
  let receivedSort;
  Application.find = (filter) => {
    receivedFilter = filter;
    return {
      sort(sort) {
        receivedSort = sort;
        return Promise.resolve([]);
      },
    };
  };

  try {
    const response = responseRecorder();
    await listApplications({
      user: { id: 'user-123' },
      query: { status: 'Applied', search: 'Northstar', sort: 'oldest' },
    }, response);
    assert.equal(receivedFilter.user, 'user-123');
    assert.equal(receivedFilter.status, 'Applied');
    assert.equal(receivedFilter.$or.length, 3);
    assert.deepEqual(receivedSort, { applicationDate: 1 });
    assert.deepEqual(response.body.data.applications, []);
  } finally {
    Application.find = originalFind;
  }
});

test('application deletion is scoped to the authenticated user', async () => {
  const originalDelete = Application.findOneAndDelete;
  let receivedFilter;
  Application.findOneAndDelete = async (filter) => {
    receivedFilter = filter;
    return null;
  };

  try {
    const response = responseRecorder();
    await deleteApplication({
      user: { id: 'user-123' },
      params: { id: '507f1f77bcf86cd799439011' },
    }, response);
    assert.deepEqual(receivedFilter, {
      _id: '507f1f77bcf86cd799439011',
      user: 'user-123',
    });
    assert.equal(response.statusCode, 404);
  } finally {
    Application.findOneAndDelete = originalDelete;
  }
});

test('application updates cannot target a record owned by another user', async () => {
  const originalUpdate = Application.findOneAndUpdate;
  let receivedFilter;
  Application.findOneAndUpdate = async (filter) => {
    receivedFilter = filter;
    return null;
  };

  try {
    const response = responseRecorder();
    await updateApplication({
      user: { id: 'user-123' },
      params: { id: '507f1f77bcf86cd799439011' },
      body: { status: 'Selected', user: 'attacker-controlled-user' },
    }, response);
    assert.deepEqual(receivedFilter, {
      _id: '507f1f77bcf86cd799439011',
      user: 'user-123',
    });
    assert.equal(response.statusCode, 404);
  } finally {
    Application.findOneAndUpdate = originalUpdate;
  }
});
