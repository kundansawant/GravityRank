const fs = require('fs');
const https = require('https');

// Read key from .env
const envFile = fs.readFileSync('.env', 'utf8');
const keyMatch = envFile.match(/OPENROUTER_API_KEY=(.*)/);
const apiKey = keyMatch ? keyMatch[1].trim() : null;

console.log("Loaded key preview:", apiKey ? apiKey.substring(0, 10) + '...' : 'null');

if (!apiKey) {
  console.error("No API key found in .env");
  process.exit(1);
}

const data = JSON.stringify({
  model: "qwen/qwen3-next-80b-a3b-instruct:free",
  messages: [{ role: "user", content: "Hello" }]
});

const options = {
  hostname: 'openrouter.ai',
  port: 443,
  path: '/api/v1/chat/completions',
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
    'HTTP-Referer': 'http://localhost:3000',
    'X-Title': 'GravityRankTest',
    'Content-Length': data.length
  }
};

const req = https.request(options, (res) => {
  let responseBody = '';
  res.on('data', (chunk) => {
    responseBody += chunk;
  });
  res.on('end', () => {
    console.log(`Status: ${res.statusCode}`);
    console.log(`Response: ${responseBody}`);
  });
});

req.on('error', (error) => {
  console.error('Request error:', error);
});

req.write(data);
req.end();
