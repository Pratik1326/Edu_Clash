import mongoose from 'mongoose';
import Post from '../models/Post';
import User from '../models/User';
import connectDB from './database';

async function seedVideoPosts() {
  try {
    await connectDB();
    
    // Find a user to be the author (use the first user in database)
    const user = await User.findOne();
    if (!user) {
      console.log('⚠️  No users found. Please create a user first.');
      mongoose.connection.close();
      return;
    }

    // Educational video posts
    const videoPosts = [
      {
        author: user._id,
        type: 'video',
        title: 'Data Structures and Algorithms - Complete Course',
        content: 'Master DSA with this comprehensive tutorial covering arrays, linked lists, trees, graphs, sorting, and searching algorithms. Perfect for coding interviews!',
        videoUrl: 'https://www.youtube.com/embed/8hly31xKli0',
        thumbnail: 'https://img.youtube.com/vi/8hly31xKli0/maxresdefault.jpg',
        likes: [],
        comments: [],
        saves: [],
        isFlagged: false,
      },
      {
        author: user._id,
        type: 'video',
        title: 'Web Development Full Course - HTML, CSS, JavaScript',
        content: 'Learn web development from scratch! This tutorial covers HTML5, CSS3, JavaScript ES6+, and modern web development practices. Build real projects!',
        videoUrl: 'https://www.youtube.com/embed/nu_pCVPKzTk',
        thumbnail: 'https://img.youtube.com/vi/nu_pCVPKzTk/maxresdefault.jpg',
        likes: [],
        comments: [],
        saves: [],
        isFlagged: false,
      },
      {
        author: user._id,
        type: 'video',
        title: 'React JS Full Course 2024 - Build Modern Web Apps',
        content: 'Complete React tutorial covering components, hooks, state management, routing, and more. Learn by building real-world applications!',
        videoUrl: 'https://www.youtube.com/embed/SqcY0GlETPk',
        thumbnail: 'https://img.youtube.com/vi/SqcY0GlETPk/maxresdefault.jpg',
        likes: [],
        comments: [],
        saves: [],
        isFlagged: false,
      },
      {
        author: user._id,
        type: 'video',
        title: 'Python Programming for Beginners - Complete Tutorial',
        content: 'Learn Python from basics to advanced concepts. Covers data types, functions, OOP, file handling, and popular libraries. Great for beginners!',
        videoUrl: 'https://www.youtube.com/embed/rfscVS0vtbw',
        thumbnail: 'https://img.youtube.com/vi/rfscVS0vtbw/maxresdefault.jpg',
        likes: [],
        comments: [],
        saves: [],
        isFlagged: false,
      },
    ];

    // Clear existing video posts
    await Post.deleteMany({ type: 'video' });
    
    // Insert new video posts
    const createdPosts = await Post.insertMany(videoPosts);
    
    console.log('✅ Successfully seeded video posts!');
    console.log(`📹 Total videos added: ${createdPosts.length}`);
    console.log('Videos:');
    createdPosts.forEach((post, idx) => {
      console.log(`  ${idx + 1}. ${post.title}`);
    });
    
    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error seeding video posts:', error);
    mongoose.connection.close();
  }
}

seedVideoPosts();
