import mongoose from 'mongoose';
import Opportunity from '../models/Opportunity';
import connectDB from './database';

const opportunities = [
  {
    title: 'Frontend Developer Intern',
    company: 'TechCorp Solutions',
    type: 'internship',
    description: 'Join our dynamic team to build cutting-edge web applications using React, Next.js, and TypeScript. You\'ll work on real projects and gain hands-on experience.',
    requirements: {
      minDuelsWon: 5,
      minLeaderboardRank: 0,
    },
    location: 'Remote',
    stipend: '$500/month',
    applyLink: 'https://example.com/apply/frontend-intern',
    isActive: true,
  },
  {
    title: 'Full Stack Developer',
    company: 'InnovateLabs',
    type: 'job',
    description: 'We\'re looking for a talented full-stack developer proficient in MERN stack. Build scalable applications and collaborate with cross-functional teams.',
    requirements: {
      minDuelsWon: 15,
      minLeaderboardRank: 50,
    },
    location: 'Bangalore, India',
    stipend: '$1500/month',
    applyLink: 'https://example.com/apply/fullstack-dev',
    isActive: true,
  },
  {
    title: 'Backend Engineering Intern',
    company: 'DataStream Inc',
    type: 'internship',
    description: 'Work with our backend team on Node.js, Express, and MongoDB. Learn about microservices architecture and API design.',
    requirements: {
      minDuelsWon: 10,
      minLeaderboardRank: 0,
    },
    location: 'Remote',
    stipend: '$600/month',
    applyLink: 'https://example.com/apply/backend-intern',
    isActive: true,
  },
  {
    title: 'Software Engineer - AI/ML',
    company: 'FutureAI',
    type: 'job',
    description: 'Join our AI team to work on machine learning models and data pipelines. Experience with Python, TensorFlow, and PyTorch preferred.',
    requirements: {
      minDuelsWon: 25,
      minLeaderboardRank: 30,
    },
    location: 'San Francisco, USA',
    stipend: '$2000/month',
    applyLink: 'https://example.com/apply/ai-engineer',
    isActive: true,
  },
  {
    title: 'Mobile App Developer Intern',
    company: 'AppWorks Studio',
    type: 'internship',
    description: 'Build cross-platform mobile applications using React Native. Work on real client projects and enhance your mobile development skills.',
    requirements: {
      minDuelsWon: 8,
      minLeaderboardRank: 0,
    },
    location: 'Hybrid - Mumbai',
    stipend: '$450/month',
    applyLink: 'https://example.com/apply/mobile-intern',
    isActive: true,
  },
];

async function seedOpportunities() {
  try {
    await connectDB();
    
    // Clear existing opportunities
    await Opportunity.deleteMany({});
    
    // Insert new opportunities
    await Opportunity.insertMany(opportunities);
    
    console.log('✅ Successfully seeded opportunities!');
    console.log(`Total opportunities: ${opportunities.length}`);
    
    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error seeding opportunities:', error);
    mongoose.connection.close();
  }
}

seedOpportunities();
