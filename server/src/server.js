const { app } = require('./app');
const { env } = require('./config/environment');
const { prisma } = require('./config/database');

async function start() {
  try {
    await prisma.$connect();
    app.listen(env.port, () => {
      console.log(`MRMS API listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
