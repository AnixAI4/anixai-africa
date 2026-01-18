// Quick test script to verify Lead model works
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testLeadModel() {
  try {
    console.log('Testing Lead model...');
    
    // Try to count leads
    const count = await prisma.lead.count();
    console.log('✅ Lead model works! Current lead count:', count);
    
    // Try to fetch leads
    const leads = await prisma.lead.findMany({ take: 5 });
    console.log('✅ Can fetch leads:', leads.length, 'leads found');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Code:', error.code);
  } finally {
    await prisma.$disconnect();
  }
}

testLeadModel();
