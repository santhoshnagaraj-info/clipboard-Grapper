const http = require('http');
const { spawn } = require('child_process');
const path = require('path');

async function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function request(url, options = {}, body = null) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const req = http.request(
      {
        hostname: parsed.hostname,
        port: parsed.port,
        path: parsed.pathname + parsed.search,
        method: options.method || 'GET',
        headers: options.headers || {},
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve({
              statusCode: res.statusCode,
              headers: res.headers,
              body: JSON.parse(data),
            });
          } catch {
            resolve({
              statusCode: res.statusCode,
              headers: res.headers,
              body: data,
            });
          }
        });
      }
    );

    req.on('error', reject);

    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

async function main() {
  console.log('--- Starting ClipCatch Backend E2E Test ---');

  // Start backend server
  const serverProcess = spawn('node', ['dist/server.js'], {
    cwd: path.join(__dirname, 'backend'),
    stdio: 'pipe',
    env: { ...process.env, PORT: '3001' },
  });

  serverProcess.stdout.on('data', (data) => {
    // console.log(`[Server] ${data.toString().trim()}`);
  });

  serverProcess.stderr.on('data', (data) => {
    console.error(`[Server Error] ${data.toString().trim()}`);
  });

  // Wait for server to boot
  await wait(1500);

  const baseUrl = 'http://127.0.0.1:3001';

  try {
    // 1. Health check
    console.log('\n1. Testing GET /health');
    const health = await request(`${baseUrl}/health`);
    console.log('   Status:', health.statusCode);
    console.log('   Response:', JSON.stringify(health.body));
    if (health.statusCode !== 200 || health.body.status !== 'ok') {
      throw new Error('Health check failed');
    }
    console.log('   ✓ Health check passed');

    // 2. Test direct PDF resolve
    console.log('\n2. Testing POST /resolve (Direct PDF)');
    const pdfRes = await request(
      `${baseUrl}/resolve`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { url: 'https://raw.githubusercontent.com/mozilla/pdf.js/master/examples/learning/helloworld.pdf', source: 'clipboard' }
    );
    console.log('   Status:', pdfRes.statusCode);
    console.log('   Metadata:', JSON.stringify(pdfRes.body.metadata));
    if (!pdfRes.body.success || pdfRes.body.metadata.category !== 'document') {
      throw new Error('PDF resolve failed');
    }
    console.log('   ✓ PDF resolve verified');

    // 3. Test direct Image resolve
    console.log('\n3. Testing POST /resolve (Direct Image)');
    const imgRes = await request(
      `${baseUrl}/resolve`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { url: 'https://picsum.photos/400/300.jpg', source: 'clipboard' }
    );
    console.log('   Status:', imgRes.statusCode);
    console.log('   Metadata:', JSON.stringify(imgRes.body.metadata));
    if (!imgRes.body.success || imgRes.body.metadata.category !== 'image') {
      throw new Error('Image resolve failed');
    }
    console.log('   ✓ Image resolve verified');

    // 3. Test YouTube link classification
    console.log('\n3. Testing POST /resolve (Platform: YouTube)');
    const ytRes = await request(
      `${baseUrl}/resolve`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', source: 'clipboard' }
    );
    console.log('   Status:', ytRes.statusCode);
    console.log('   Platform:', ytRes.body.platform, '| isPlatformLink:', ytRes.body.isPlatformLink);
    if (!ytRes.body.success || ytRes.body.platform !== 'youtube' || !ytRes.body.isPlatformLink) {
      throw new Error('YouTube classification failed');
    }
    console.log('   ✓ YouTube platform classification verified');

    // 4. Test Invalid URL error handling
    console.log('\n4. Testing POST /resolve (Invalid URL Error handling)');
    const errRes = await request(
      `${baseUrl}/resolve`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { url: 'not-a-url' }
    );
    console.log('   Status:', errRes.statusCode);
    console.log('   Error Code:', errRes.body.error?.code);
    if (errRes.statusCode !== 400 || errRes.body.error?.code !== 'INVALID_URL') {
      throw new Error('Error handling failed');
    }
    console.log('   ✓ Invalid URL handling verified');

    console.log('\n========================================');
    console.log('🎉 ALL END-TO-END VERIFICATION TESTS PASSED!');
    console.log('========================================\n');
  } finally {
    serverProcess.kill('SIGTERM');
  }
}

main().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
