import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dns from 'dns';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Job from '../models/Job.js';

dns.setDefaultResultOrder('ipv4first');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const seed = async () => {
  await connectDB();

  // Clear existing data
  await User.deleteMany({});
  await Job.deleteMany({});
  console.log('🗑️  Cleared existing data');

  // Create recruiter
  const recruiter = await User.create({
    name: 'TechCorp Recruiter',
    email: 'recruiter@techcorp.com',
    password: 'password123',
    role: 'recruiter',
    companyName: 'TechCorp India',
    location: 'Bangalore, India',
    bio: 'We hire the best engineers.',
  });

  // Create job seeker
  await User.create({
    name: 'Anurag Sharma',
    email: 'anurag@example.com',
    password: 'password123',
    role: 'jobSeeker',
    skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
    location: 'Delhi, India',
    bio: 'Full-stack developer looking for exciting opportunities.',
  });

  // Create sample jobs
  const jobs = [
    {
      title: 'Full Stack Developer',
      company: 'TechCorp India',
      location: 'Bangalore, India',
      employmentType: 'full-time',
      salary: { min: 800000, max: 1500000, currency: 'INR', period: 'yearly' },
      experience: { min: 1, max: 3, label: '1-3 years' },
      description: 'We are looking for a passionate Full Stack Developer to join our team.',
      requirements: ['Bachelor\'s degree in CS', '1+ years of experience'],
      skills: ['React', 'Node.js', 'MongoDB', 'Express'],
      recruiter: recruiter._id,
      status: 'open',
      applicationDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'React Native Developer',
      company: 'TechCorp India',
      location: 'Remote',
      employmentType: 'remote',
      salary: { min: 600000, max: 1200000, currency: 'INR', period: 'yearly' },
      experience: { min: 0, max: 2, label: '0-2 years' },
      description: 'Exciting opportunity for a React Native developer to build mobile apps.',
      requirements: ['Experience with React Native', 'Knowledge of REST APIs'],
      skills: ['React Native', 'JavaScript', 'Redux'],
      recruiter: recruiter._id,
      status: 'open',
      applicationDeadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Backend Intern',
      company: 'TechCorp India',
      location: 'Hyderabad, India',
      employmentType: 'internship',
      salary: { min: 15000, max: 25000, currency: 'INR', period: 'monthly' },
      experience: { min: 0, max: 1, label: 'Fresher' },
      description: 'Join our backend team as an intern. Learn and grow with us.',
      requirements: ['Knowledge of Node.js', 'Understanding of REST APIs'],
      skills: ['Node.js', 'MongoDB', 'Express'],
      recruiter: recruiter._id,
      status: 'open',
      applicationDeadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    },
  ];

  await Job.insertMany(jobs);

  console.log('✅ Seed data created:');
  console.log('   👤 Recruiter: recruiter@techcorp.com / password123');
  console.log('   👤 Job Seeker: anurag@example.com / password123');
  console.log('   💼 3 sample jobs created');

  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
