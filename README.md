# EduClash - Convert Skills into Real Opportunities

A competitive programming platform that transforms coding skills into real career opportunities through live duels, gamification, and performance-based unlocks.

## ✨ Current Features (v2.0)

### 🔐 Authentication & User Management
- ✅ Secure JWT-based authentication
- ✅ User registration with validation
- ✅ Protected routes and middleware
- ✅ Session management
- ✅ User profiles with stats
- ✅ **Profile editing** - Update name, bio, location, avatar

### ⚔️ Real-time Duel System
- ✅ Challenge any user to a coding duel
- ✅ AI-generated coding problems (OpenAI integration)
- ✅ Fallback problems when API unavailable
- ✅ Real-time battle updates via Socket.io
- ✅ Multi-language support: Python, Java, C++
- ✅ Code execution with test cases
- ✅ Automatic winner determination
- ✅ Accept/Decline/Cancel duel functionality
- ✅ Live submission tracking
- ✅ **Auto-badge awards** after duel completion

### 🎮 Gamification System
- ✅ **XP System**: Earn 50 XP for wins, 20 XP for participation
- ✅ **Level Progression**: 100 XP = 1 Level
- ✅ **Rank System**: Bronze → Silver → Gold → Platinum → Diamond
- ✅ **Daily Streaks**: Track consecutive login days
- ✅ **9 Achievement Badges** (Auto-awarded):
  - 🏆 First Win - Win your first duel
  - 🏆 Code Warrior - Win 10 duels
  - 🏆 Duel Legend - Win 50 duels
  - 🏆 Streak Master - Maintain 7-day learning streak
  - 🏆 Persistent Learner - Maintain 30-day learning streak
  - 🏆 Problem Solver - Solve 20 practice problems
  - 🏆 Practice Master - Solve 100 practice problems
  - 🏆 Speed Demon - Manual award for fast completion
  - 🏆 Comment Enthusiast - Manual award for community engagement

### 🏋️ Practice Arena
- ✅ **20+ Coding Problems** across multiple difficulty levels
- ✅ **Categories**: Arrays, Strings, Math, Dynamic Programming, Trees, Graphs, Linked Lists, Stack, Backtracking
- ✅ **Difficulty Levels**: Easy (7), Medium (9), Hard (4)
- ✅ **Multi-language Support**: Java, C++, Python
- ✅ **Real-time Code Execution** with test cases
- ✅ **Starter Code Templates** for each language
- ✅ **Hints System** for problem-solving guidance
- ✅ **Auto-badge awards** after problem completion
- ✅ **XP Rewards**: 10 XP (Easy), 20 XP (Medium), 30 XP (Hard)
- ✅ Problems include: Two Sum, Valid Anagram, Fizz Buzz, Product Array, Group Anagrams, Climbing Stairs, Trapping Rain Water, Binary Tree Max Depth, Level Order Traversal, Number of Islands, Course Schedule, Edit Distance, Longest Substring Without Repeating, Merge Two Sorted Lists, Reverse Linked List, Minimum Window Substring, Valid Parentheses, Search Rotated Sorted Array, Word Ladder, Permutations

### 📊 Leaderboards
- ✅ Global leaderboard by duel wins
- ✅ Regional leaderboard support (backend ready)
- ✅ Real-time ranking updates
- ✅ User statistics display

### 👤 User Profiles
- ✅ Comprehensive stats dashboard
- ✅ Win/Loss/Total duels tracking
- ✅ XP, Level, and Rank display
- ✅ Learning streak counter
- ✅ Badge showcase with auto-awards
- ✅ Fresh data fetching from API
- ✅ **Profile editing** - Name, bio, location, avatar URL
- ✅ **Interests display** - Skills and interests tags
- ✅ **Statistics**: Duels won/lost, problems solved, streak days

### 💬 Community Features
- ✅ **Home Feed** with user posts
- ✅ **Like System** - Like/unlike posts
- ✅ **Comment System** - Add comments to posts
- ✅ **Comment Display** - View all comments with author info
- ✅ **Expandable Comments** - Toggle comment visibility
- ✅ **Real-time Updates** - Instant like/comment updates

### 🔓 Opportunity Unlocking
- ✅ Unlock opportunities section at 5 duel wins
- ✅ Performance-based progression
- ✅ **5 Sample Opportunities**:
  - Frontend Developer Intern (5 wins, Remote, $500/month)
  - Full Stack Developer (15 wins, Bangalore, $1500/month)
  - Backend Engineering Intern (10 wins, Remote, $600/month)
  - Software Engineer AI/ML (25 wins, San Francisco, $2000/month)
  - Mobile App Developer Intern (8 wins, Mumbai, $450/month)
- ✅ **Eligibility Filtering** - Only show opportunities you qualify for
- ✅ **Apply Links** - Direct application to real opportunities
- ✅ **Location & Stipend Display** - Complete job details

### 💬 User Experience
- ✅ **Light Theme Design** - Clean white backgrounds with colorful accents
- ✅ **Vibrant Color Palette** - Purple, blue, amber, red accent colors
- ✅ **Gradient Cards** - Beautiful gradient backgrounds for stats
- ✅ **Hover Effects** - Interactive card animations
- ✅ Beautiful Radix UI toast notifications
- ✅ Victory/defeat feedback messages
- ✅ Loading states and error handling
- ✅ Responsive design with Tailwind CSS
- ✅ Monaco code editor integration
- ✅ Logout functionality
- ✅ **Scrollable Sidebar** - Fixed layout with flex-based navigation

### 🔌 Real-time Features
- ✅ Socket.io integration
- ✅ Live duel status updates
- ✅ Instant challenge notifications
- ✅ Real-time leaderboard changes
- ✅ Profile refresh on duel completion
- ✅ Live comment and like updates

## 🛠️ Tech Stack

### Frontend
- Next.js 15 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- Radix UI (@radix-ui/react-*)
- Shadcn UI components
- Monaco Editor (VS Code's editor)
- Socket.io Client
- Lucide React icons
- Axios for API calls

### Backend
- Node.js & Express.js
- TypeScript
- MongoDB with Mongoose
- JWT Authentication
- Socket.io for real-time communication
- OpenAI API (GPT-4o-mini) for problem generation
- bcryptjs for password hashing
- Code execution engine (multi-language)
- **Auto-badge system** with smart detection
- **Practice problem database** (20+ problems)
- **Seeding utilities** for initial data
18.x or higher
- MongoDB (local installation or MongoDB Atlas)
- OpenAI API Key (optional - has fallback problems)
- npm or yarn package manager
- Node.js v20.x or higher
- MongoDB (local or Atlas)
- OpenAI API Key

## 🔧 Installation

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd Web_EduClash
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file (copy from .env.example)
# Add your MongoDB URI and OpenAI API key

# Start development server
npm run dev
```

Backend will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local file
# NEXT_PUBLIC_API_URL=http://localhost:5000
# NEXT_PUBLIC_SOCKET_URL=http://localhost:5000

# Start development server
npm run dev
```

Frontend will run on `http://localhost:3000`

## 🔑 Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/educlash
JWT_SECRET=your-secret-key
OPENAI_API_KEY=your-openai-api-key
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

## 📁 Project Structure

```
Web_EduClash/
├── backend/
│   ├── src/
│   │   ├── models/          # MongoDB schemas
│   │   ├── controllers/     # Route controllers
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Auth & error handling
│   │   ├── utils/           # Utilities (DB, OpenAI, code execution)
│   │   └── server.ts         # Express server
│   └── package.json
├── frontend/
│   ├── app/                 # Next.js pages
│   ├── components/          # React components
│   ├── lib/                 # Utilities & API
│   └── package.json
└── README.md
```

## 🎯 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Duels
- `POST /api/duels/challenge` - Challenge a  challenge
- `POST /api/duels/:id/decline` - Decline duel challenge
- `POST /api/duels/:id/cancel` - Cancel pending duel (challenger only)
- `POST /api/duels/:id/submit` - Submit code solution
- `GET /api/duels/:id` - Get duel details
- `GET /api/duels` - Get user's duels (all statuses)ails
- `GET /api/duels` - Get user's duels

### Posts
- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create post
- `POST /api/posts/:id/like` - Like post
- `POST /api/posts/:id/comment` - Add comment to post

### Practice
- `GET /api/practice/problems` - Get all practice problems
- `GET /api/practice/problems/:id` - Get specific problem
- `POST /api/practice/problems/:id/submit` - Submit solution

### Opportunities
- `GET /api/opportunities` - Get all opportunities (filtered by eligibility)
- `POST /api/opportunities` - Create opportunity (admin)

### Leaderboard
- `GET /api/leaderboard/global` - Global leaderboard
- `GET /api/leaderboard/regional` - Regional leaderboard

### Users
- `GET /api/users/challenge` - Get list of users to challenge
- `GET /api/users/:username` - Get user profile by username
- `PUT /api/users/profile` - Update user profile (name, bio, location, avatar)

## 🎯 How to Use

### Getting Started
1. **Register**: Create account with username, email, password
2. **Login**: Sign in to access the platform
3. **Explore Home**: View your stats (Level, XP, Rank, Streak) and community feed
4. **Engage with Posts**: Like and comment on community posts

### Practice Arena
1. Navigate to **Practice Arena** from sidebar
2. Browse 20+ coding problems across 9 categories
3. Filter by difficulty (Easy, Medium, Hard) or category
4. Select a problem and read the description
5. Write your solution in Java, C++, or Python
6. Submit and get instant feedback with test results
7. Earn XP and badges for solving problems

### Starting a Duel
1. Click **"Duels"** in the sidebar
2. Choose an opponent from the user list
3. Click **Challenge** - system generates a coding problem
4. Wait for opponent to accept

### During a Duel
1. Read the problem description and constraints
2. Write your solution in Python, Java, or C++
3. Use the Monaco editor (same as VS Code)
4. Click **Submit Solution** when ready
5. Code runs against test cases automatically
6. Winner determined by correct solutions and speed
7. Earn XP, level up, and unlock badges

### Profile & Badges
1. Click **Profile** in sidebar to view your stats
2. See your Win/Loss ratio, problems solved, and streak
3. View earned badges (auto-awarded based on achievements)
4. Click **Edit Profile** to update name, bio, location, avatar
5. Badges are automatically awarded when you:
   - Win duels (First Win, Code Warrior, Duel Legend)
   - Maintain streaks (Streak Master, Persistent Learner)
   - Solve practice problems (Problem Solver, Practice Master)

### Unlocking Opportunities
1. Win 5 duels to unlock the **Opportunities** section
2. View real internship and job opportunities
3. Filter by eligibility (based on your duel wins and rank)
4. Click **Apply Now** to apply directly

## 🚧 Planned Features (Roadmap)

### High Priority
- [x] ~~Practice Arena - Solo problem solving~~ ✅ **COMPLETED**
- [x] ~~Profile Customization - Bio editing, avatar upload~~ ✅ **COMPLETED**
- [ ] Notifications Panel - In-app challenge notifications
- [ ] Match History - Review past duels and code
- [ ] Friend System - Add friends and private challenges

### Medium Priority
- [ ] Analytics Dashboard - Performance charts and insights
- [ ] Code Editor Themes - Dark/Light/Custom themes
- [ ] Tournament System - Weekly/Monthly competitions
- [ ] Team Duels - 2v2 or 3v3 battles
- [ ] Ranked Mode - ELO rating system

### Low Priority
- [ ] Live Chat - Real-time messaging
- [ ] Video Tutorials - Learning content
- [ ] Code Review - AI-powered suggestions
- [ ] Mobile App - React Native version

## 🐛 Known Issues

- ~~Home feed posts are placeholder data~~ ✅ **FIXED** - Real posts with comments and likes
- ~~Practice Arena shows "Coming Soon"~~ ✅ **FIXED** - 20+ problems available
- Regional leaderboards not connected to frontend
- Some CSS linting warnings (non-functional)

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Requestngs
- Showcase verified skills to employers

## 🏆 Achievement System

### Auto-Awarded Badges
All badges are automatically awarded when you meet the requirements:

| Badge | Requirement | Category |
|-------|------------|----------|
| 🏆 First Win | Win your first duel | Duels |
| 🏆 Code Warrior | Win 10 duels | Duels |
| 🏆 Duel Legend | Win 50 duels | Duels |
| 🏆 Streak Master | Maintain 7-day learning streak | Consistency |
| 🏆 Persistent Learner | Maintain 30-day learning streak | Consistency |
| 🏆 Problem Solver | Solve 20 practice problems | Practice |
| 🏆 Practice Master | Solve 100 practice problems | Practice |
| 🏆 Speed Demon | Fast duel completion (manual) | Special |
| 🏆 Comment Enthusiast | Active community member (manual) | Community |

**Note**: Badges are checked and awarded automatically after completing duels or practice problems. Check your profile to see your badge collection!

## 📈 Progression System

### XP & Levels
- Win a duel: **+50 XP**
- Lose a duel: **+20 XP** (participation reward)
- 100 XP = 1 Level

### Ranks by Level
- **Bronze**: Level 1-4
- **Silver**: Level 5-9
- **Gold**: Level 10-19
- **Platinum**: Level 20-34
- **Diamond**: Level 35+

### Daily Streaks
- Login daily to maintain streak
- Streak resets if you skip a day
- Streaks displayed on home page and profile

## 🚧 Planned Features (Roadmap)

### High Priority
- [ ] Practice Arena - Solo problem solving
- [ ] Notifications Panel - In-app challenge notifications
- [ ] Match History - Review past duels and code
- [ ] Friend System - Add friends and private challenges
- [ ] Profile Customization - Avatar upload, bio editing

### Medium Priority
- [ ] Analytics Dashboard - Performance charts and insights
- [ ] Code Editor Themes - Dark/Light/Custom themes
- [ ] Tournament System - Weekly/Monthly competitions
- [ ] Team Duels - 2v2 or 3v3 battles
- [ ] Ranked Mode - ELO rating system

### Low Priority
- [ ] Live Chat - Real-time messaging
- [ ] Video Tutorials - Learning content
- [ ] Code Review - AI-powered suggestions
- [ ] Mobile App - React Native version

See [FEATURE_RECOMMENDATIONS.md](./FEATURE_RECOMMENDATIONS.md) for detailed feature analysis.

## 🐛 Known Issues

- Home feed posts are placeholder data
- Practice Arena shows "Coming Soon"
- Regional leaderboards not connected to frontend
- Some CSS linting warnings (non-functional)

## 🔒 Security Features

- ✅ JWT token-based authentication
- ✅ Password hashing with bcryptjs
- ✅ Protected API routes with middleware
- ✅ CORS configuration
- ✅ Environment variable protection
- ⚠️ Consider httpOnly cookies for production
- ⚠️ Add rate limiting for production
- ⚠️ Implement input sanitization

## 🎯 Performance

- Real-time updates via Socket.io
- MongoDB indexing on frequently queried fields
- TypeScript for type safety
- Efficient code execution engine
- Responsive UI with Tailwind CSS

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📞 Support & Contact

For issues, feature requests, or questions:
- Create an issue on GitHub
- Check [FEATURE_RECOMMENDATIONS.md](./FEATURE_RECOMMENDATIONS.md) for planned features
- Review documentation files in project root

## 📝 Documentation Files

- `README.md` - Main documentation (you are here)
- `QUICK_START.md` - Quick setup and launch guide

## 🆕 What's New in v2.0

### Major Features Added
✅ **Practice Arena** - 20+ coding problems across 9 categories  
✅ **Comment System** - Full commenting on posts with expand/collapse  
✅ **Profile Editing** - Update name, bio, location, avatar  
✅ **Auto-Badge System** - 9 badges with smart detection and auto-awards  
✅ **Light Theme** - Clean design with colorful accents  
✅ **Opportunities Page** - 5 sample jobs/internships with eligibility filtering  
✅ **Improved Sidebar** - Scrollable layout with better navigation  

### Bug Fixes
✅ Fixed comment content not displaying  
✅ Fixed profile page infinite loading  
✅ Fixed location object rendering error  
✅ Fixed icon imports (Code, Filter)  
✅ Fixed TypeScript compilation errors  
✅ Fixed sidebar scrolling issues  

### Database Seeds
✅ Practice problems seed script (20 problems)  
✅ Opportunities seed script (5 opportunities)  

---

**Built with ❤️ to transform coding skills into real career opportunities**

*Current Version: 2.0.0*  
*Last Updated: January 2026*

**Note**: Make sure MongoDB is running before starting the backend server. For local MongoDB, ensure the service is running. For MongoDB Atlas, use the connection string in your `.env` file.

