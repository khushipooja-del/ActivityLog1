import ngrok from 'ngrok';

async function startTunnels() {
  try {
    console.log('\n🚀 Starting Ngrok tunnels...\n');

    // Tunnel for backend API
    const backendUrl = await ngrok.connect({
      proto: 'http',
      addr: 5005,
      authtoken: process.env.NGROK_AUTH_TOKEN
    });

    console.log(`\n✅ BACKEND API PUBLIC URL:`);
    console.log(`   ${backendUrl}`);
    console.log(`   Use this in your app: ${backendUrl}/api\n`);

    // Tunnel for frontend
    const frontendUrl = await ngrok.connect({
      proto: 'http',
      addr: 5175,
      authtoken: process.env.NGROK_AUTH_TOKEN
    });

    console.log(`✅ FRONTEND APP PUBLIC URL:`);
    console.log(`   ${frontendUrl}\n`);

    console.log('📡 Tunnels are live! Press Ctrl+C to stop.\n');

    // Keep the process running
    process.on('SIGINT', async () => {
      console.log('\n\nClosing tunnels...');
      await ngrok.disconnect();
      await ngrok.kill();
      process.exit(0);
    });

  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

startTunnels();
