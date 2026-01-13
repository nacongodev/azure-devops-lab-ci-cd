const http = require('http');
const assert = require('assert');
const server = require('../server');

function request(path, port) {
  return new Promise((resolve, reject) => {
    const opts = { hostname: '127.0.0.1', port, path, method: 'GET' };
    const req = http.request(opts, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', reject);
    req.end();
  });
}

(async () => {
  const srv = await new Promise((resolve) => {
    const s = server.listen(0, () => resolve(s));
  });
  const port = srv.address().port;

  try {
    const health = await request('/health', port);
    assert.strictEqual(health.status, 200);
    const hjson = JSON.parse(health.body);
    assert.strictEqual(hjson.message, 'Server is Live');
    assert.ok(typeof hjson.uptime === 'number');

    const root = await request('/', port);
    assert.strictEqual(root.status, 200);
    const rjson = JSON.parse(root.body);
    assert.ok(rjson.version);

    console.log('All tests passed');
  } catch (err) {
    console.error('Test failed:', err);
    process.exitCode = 1;
  } finally {
    srv.close();
  }
})();
