# 🚀 Quick Start Guide - EduClash v2.0

## Prerequisites Check ✅

You need:
- ✅ Node.js v18.x or higher (v20.x recommended)
- ✅ npm v10.x or higher
- ✅ MongoDB v5.x or higher (local or Atlas)
- ✅ Git
- ✅ OpenAI API Key (optional - has fallback problems)

## 🏃‍♂️ Start the Application

### Step 1: Start MongoDB
Make sure MongoDB is running:
- **Local MongoDB**: Ensure the service is running
- **MongoDB Compass**: Check connection status
- **MongoDB Atlas**: Use your connection string in `.env`

### Step 2: Start Backend

```bash
cd backend
npm install
npm run dev
```

The backend will start on `http://localhost:5000`

**Note**: Make sure you have a `.env` file in the backend folder with:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/educlash
JWT_SECRET=your-secret-here
OPENAI_API_KEY=your-key-here  # Optional
FRONTEND_URL=http://localhost:3000
```

### Step 3: Start Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will start on `http://localhost:3000`

### Step 4: Seed Initial Data (Optional)

To add sample practice problems and opportunities:

```bash
cd backend
npx ts-node src/utils/seedPracticeProblems.ts
npx ts-node src/utils/seedOpportunities.ts
```

This will add:
- 20 practice problems (Easy: 7, Medium: 9, Hard: 4)
- 5 job/internship opportunities

## 🎯 First Steps

1. **Register**: Go to `http://localhost:3000/register` and create an account
2. **Login**: Sign in with your credentials
3. **Explore Home**: Check out the community feed, like and comment on posts
4. **Try Practice**: Solve coding problems in the Practice Arena
5. **Start Dueling**: Challenge other users to code battles
6. **Track Progress**: Watch your XP, level, and badges grow
7. **Unlock Opportunities**: Win 5 duels to access job opportunities

## 📝 Important Notes

### Backend Environment Variables
Create `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/educlash
JWT_SECRET=your-jwt-secret-key-here
OPENAI_API_KEY=your-openai-api-key-here
FRONTEND_URL=http://localhost:3000
```

### Frontend Environment Variables
Create `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB service is running
- Check if MongoDB is on port 27017
- Verify connection string in `.env`
- For Atlas: Use correct connection string with username/password

### Port Already in Use
- Backend: Change `PORT` in `.env`
- Frontend: Use `npm run dev -- -p 3001` for different port

### OpenAI API Errors
- Verify API key is correct
- Check API quota/credits
- **No problem!** Fallback problems are used if API fails

### Code Execution Issues
- Ensure Python is installed and in PATH
- For Java: Install JDK 11 or higher
- For C++: Install MinGW (Windows) or g++ (Linux/Mac)
- Code execution happens server-side

### Seeding Errors
- Make sure MongoDB is connected
- Run seed scripts from backend directory
- Check console for specific error messages

### Profile/Comments Not Loading
- Clear browser cache and localStorage
- Check browser console for errors
- Verify backend is running and connected
- Check MongoDB for data

### Badge Not Appearing
- Badges are auto-awarded after duels/practice
- Refresh profile page to see new badges
- Check backend console for badge award logs

## 📚 Next Steps

### Features to Try
1. **Practice Arena**
   - 20+ problems across 9 categories
   - Filter by difficulty or category
   - Earn XP and badges for solving
   
2. **Community Features**
   - Like and comment on posts
   - View other users' profiles
   - Engage with the community

3. **Dueling System**
   - Challenge users to code battles
   - Real-time duel updates
   - Win to earn XP and badges

4. **Profile Customization**
   - Edit your profile (name, bio, location, avatar)
   - View your badge collection
   - Track your statistics

5. **Opportunities**
   - Win 5 duels to unlock
   - Browse real job/internship opportunities
   - Apply directly through the platform

### What's New in v2.0
✅ Practice Arena with 20+ problems  
✅ Comment system on posts  
✅ Profile editing functionality  
✅ Auto-badge system (9 badges)  
✅ Light theme with colorful design  
✅ Opportunities page with sample jobs  
✅ Improved sidebar navigation  

## 🎉 You're All Set!

The application is ready to use. Start coding, competing, and earning opportunities! 🚀

### Quick Links
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- README: [Full Documentation](README.md)

---

**Need Help?**  
Check the main [README.md](README.md) for detailed documentation, API endpoints, and troubleshooting tips.

