// Shipyard environments sit behind SSO. A GET with ?shipyard_token=<token>
// sets a session cookie, which the request context then reuses.
async function authenticate(request) {
  const token = process.env.BYPASS_TOKEN;
  if (token) {
    await request.get(`/?shipyard_token=${encodeURIComponent(token)}`);
  }
}

function uniqueEmail() {
  return `e2e-${Date.now()}-${Math.floor(Math.random() * 1e6)}@martianbank.test`;
}

module.exports = { authenticate, uniqueEmail };
