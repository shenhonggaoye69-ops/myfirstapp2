const { betterAuth } = require('better-auth');
const { PrismaClient } = require('@prisma/client');
const { prismaAdapter } = require('better-auth/adapters/prisma');

const prisma = new PrismaClient();

const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: 'sqlite' }),
  emailAndPassword: { enabled: true },
  secret: process.env.BETTER_AUTH_SECRET,
});

module.exports = { auth };
