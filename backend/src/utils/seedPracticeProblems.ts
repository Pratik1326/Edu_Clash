import mongoose from "mongoose";
import PracticeProblem from "../models/PracticeProblem";
import connectDB from "../utils/database";

const problems = [
  // EASY - Arrays
  {
    title: "Two Sum",
    description:
      "Given an array of integers nums and an integer target, return indices of the two numbers that add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.",
    difficulty: "easy",
    category: "arrays",
    tags: ["arrays", "hash-table", "easy"],
    sampleTestCases: [
      {
        input: "[2,7,11,15]\n9",
        output: "[0,1]",
      },
      {
        input: "[3,2,4]\n6",
        output: "[1,2]",
      },
    ],
    hiddenTestCases: [
      {
        input: "[3,3]\n6",
        output: "[0,1]",
      },
    ],
    starterCode: {
      java: "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def twoSum(self, nums: List[int], target: int) -> List[int]:\n        # Your code here\n        pass",
    },
    hints: [
      "Use a hash map to store numbers you've seen",
      "For each number, check if (target - number) exists in the map",
    ],
    solution:
      "Use a hash map. For each number, check if target-number exists in map. If yes, return indices. Otherwise, add current number to map.",
    timeLimit: 2000,
  },

  // EASY - Strings
  {
    title: "Valid Anagram",
    description:
      "Given two strings s and t, return true if t is an anagram of s, and false otherwise. An Anagram is a word formed by rearranging the letters of a different word, using all original letters exactly once.",
    difficulty: "easy",
    category: "strings",
    tags: ["strings", "hash-table", "easy"],
    sampleTestCases: [
      {
        input: "anagram\nnagaram",
        output: "true",
      },
      {
        input: "rat\ncar",
        output: "false",
      },
    ],
    hiddenTestCases: [
      {
        input: "listen\nsilent",
        output: "true",
      },
    ],
    starterCode: {
      java: "class Solution {\n    public boolean isAnagram(String s, String t) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    bool isAnagram(string s, string t) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def isAnagram(self, s: str, t: str) -> bool:\n        # Your code here\n        pass",
    },
    hints: [
      "Count the frequency of each character",
      "Two strings are anagrams if they have the same character frequencies",
    ],
    solution:
      "Count frequency of each character in both strings using hash map or array. Compare frequencies.",
    timeLimit: 2000,
  },

  // EASY - Math
  {
    title: "Fizz Buzz",
    description:
      "Given an integer n, return a string array answer (1-indexed) where: answer[i] == 'FizzBuzz' if i is divisible by 3 and 5, answer[i] == 'Fizz' if i is divisible by 3, answer[i] == 'Buzz' if i is divisible by 5, answer[i] == i (as a string) if none of the above conditions are true.",
    difficulty: "easy",
    category: "math",
    tags: ["math", "string", "easy"],
    sampleTestCases: [
      {
        input: "3",
        output: '["1","2","Fizz"]',
      },
      {
        input: "5",
        output: '["1","2","Fizz","4","Buzz"]',
      },
    ],
    hiddenTestCases: [
      {
        input: "15",
        output:
          '["1","2","Fizz","4","Buzz","Fizz","7","8","Fizz","Buzz","11","Fizz","13","14","FizzBuzz"]',
      },
    ],
    starterCode: {
      java: "class Solution {\n    public List<String> fizzBuzz(int n) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    vector<string> fizzBuzz(int n) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def fizzBuzz(self, n: int) -> List[str]:\n        # Your code here\n        pass",
    },
    hints: [
      "Check divisibility by 15 first (both 3 and 5)",
      "Use modulo operator % to check divisibility",
    ],
    solution:
      "Loop from 1 to n. Check divisibility by 15, then 3, then 5, otherwise add number as string.",
    timeLimit: 2000,
  },

  // MEDIUM - Arrays
  {
    title: "Product of Array Except Self",
    description:
      "Given an integer array nums, return an array answer such that answer[i] is equal to the product of all elements of nums except nums[i]. You must write an algorithm that runs in O(n) time and without using the division operation.",
    difficulty: "medium",
    category: "arrays",
    tags: ["arrays", "prefix-sum", "medium"],
    sampleTestCases: [
      {
        input: "[1,2,3,4]",
        output: "[24,12,8,6]",
      },
      {
        input: "[-1,1,0,-3,3]",
        output: "[0,0,9,0,0]",
      },
    ],
    hiddenTestCases: [
      {
        input: "[2,3,4,5]",
        output: "[60,40,30,24]",
      },
    ],
    starterCode: {
      java: "class Solution {\n    public int[] productExceptSelf(int[] nums) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    vector<int> productExceptSelf(vector<int>& nums) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def productExceptSelf(self, nums: List[int]) -> List[int]:\n        # Your code here\n        pass",
    },
    hints: [
      "Calculate prefix products from left",
      "Calculate suffix products from right",
      "Combine both in a single pass",
    ],
    solution:
      "Use two passes: first calculate left products, then right products while building result.",
    timeLimit: 2000,
  },

  // MEDIUM - Strings
  {
    title: "Group Anagrams",
    description:
      "Given an array of strings strs, group the anagrams together. You can return the answer in any order. An Anagram is a word formed by rearranging letters of a different word, using all original letters exactly once.",
    difficulty: "medium",
    category: "strings",
    tags: ["strings", "hash-table", "sorting", "medium"],
    sampleTestCases: [
      {
        input: '["eat","tea","tan","ate","nat","bat"]',
        output: '[["bat"],["nat","tan"],["ate","eat","tea"]]',
      },
      {
        input: '[""]',
        output: '[[""]]',
      },
    ],
    hiddenTestCases: [
      {
        input: '["a"]',
        output: '[["a"]]',
      },
    ],
    starterCode: {
      java: "class Solution {\n    public List<List<String>> groupAnagrams(String[] strs) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    vector<vector<string>> groupAnagrams(vector<string>& strs) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:\n        # Your code here\n        pass",
    },
    hints: [
      "Sort each string and use it as a key",
      "Use a hash map with sorted string as key and list of anagrams as value",
    ],
    solution:
      "Use hash map. For each string, sort it and use as key. Group strings with same sorted key.",
    timeLimit: 2000,
  },

  // MEDIUM - Dynamic Programming
  {
    title: "Climbing Stairs",
    description:
      "You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?",
    difficulty: "medium",
    category: "dynamic-programming",
    tags: ["dynamic-programming", "math", "medium"],
    sampleTestCases: [
      {
        input: "2",
        output: "2",
      },
      {
        input: "3",
        output: "3",
      },
    ],
    hiddenTestCases: [
      {
        input: "5",
        output: "8",
      },
    ],
    starterCode: {
      java: "class Solution {\n    public int climbStairs(int n) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    int climbStairs(int n) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def climbStairs(self, n: int) -> int:\n        # Your code here\n        pass",
    },
    hints: [
      "This is a Fibonacci sequence problem",
      "Ways to reach step n = ways to reach (n-1) + ways to reach (n-2)",
    ],
    solution:
      "Use dynamic programming. dp[i] = dp[i-1] + dp[i-2]. Base cases: dp[0]=1, dp[1]=1.",
    timeLimit: 2000,
  },

  // HARD - Arrays
  {
    title: "Trapping Rain Water",
    description:
      "Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.",
    difficulty: "hard",
    category: "arrays",
    tags: ["arrays", "two-pointers", "dynamic-programming", "hard"],
    sampleTestCases: [
      {
        input: "[0,1,0,2,1,0,1,3,2,1,2,1]",
        output: "6",
      },
      {
        input: "[4,2,0,3,2,5]",
        output: "9",
      },
    ],
    hiddenTestCases: [
      {
        input: "[2,0,2]",
        output: "2",
      },
    ],
    starterCode: {
      java: "class Solution {\n    public int trap(int[] height) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    int trap(vector<int>& height) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def trap(self, height: List[int]) -> int:\n        # Your code here\n        pass",
    },
    hints: [
      "Water at position i = min(maxLeft[i], maxRight[i]) - height[i]",
      "Use two pointers approach for O(1) space",
    ],
    solution:
      "Use two pointers from both ends. Track max heights. Water trapped = min(leftMax, rightMax) - current height.",
    timeLimit: 2000,
  },

  // EASY - Trees
  {
    title: "Maximum Depth of Binary Tree",
    description:
      "Given the root of a binary tree, return its maximum depth. A binary tree's maximum depth is the number of nodes along the longest path from the root node down to the farthest leaf node.",
    difficulty: "easy",
    category: "trees",
    tags: ["trees", "recursion", "depth-first-search", "easy"],
    sampleTestCases: [
      {
        input: "[3,9,20,null,null,15,7]",
        output: "3",
      },
      {
        input: "[1,null,2]",
        output: "2",
      },
    ],
    hiddenTestCases: [
      {
        input: "[]",
        output: "0",
      },
    ],
    starterCode: {
      java: "class Solution {\n    public int maxDepth(TreeNode root) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    int maxDepth(TreeNode* root) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def maxDepth(self, root: Optional[TreeNode]) -> int:\n        # Your code here\n        pass",
    },
    hints: [
      "Use recursion",
      "Depth = 1 + max(left subtree depth, right subtree depth)",
    ],
    solution:
      "Recursively calculate: if root is null return 0, else return 1 + max(maxDepth(left), maxDepth(right)).",
    timeLimit: 2000,
  },

  // MEDIUM - Trees
  {
    title: "Binary Tree Level Order Traversal",
    description:
      "Given the root of a binary tree, return the level order traversal of its nodes' values. (i.e., from left to right, level by level).",
    difficulty: "medium",
    category: "trees",
    tags: ["trees", "breadth-first-search", "medium"],
    sampleTestCases: [
      {
        input: "[3,9,20,null,null,15,7]",
        output: "[[3],[9,20],[15,7]]",
      },
      {
        input: "[1]",
        output: "[[1]]",
      },
    ],
    hiddenTestCases: [
      {
        input: "[]",
        output: "[]",
      },
    ],
    starterCode: {
      java: "class Solution {\n    public List<List<Integer>> levelOrder(TreeNode root) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    vector<vector<int>> levelOrder(TreeNode* root) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:\n        # Your code here\n        pass",
    },
    hints: [
      "Use BFS with a queue",
      "Process nodes level by level",
    ],
    solution:
      "Use queue for BFS. For each level, process all nodes in queue, add their children for next level.",
    timeLimit: 2000,
  },

  // EASY - Graphs
  {
    title: "Number of Islands",
    description:
      "Given an m x n 2D binary grid which represents a map of '1's (land) and '0's (water), return the number of islands. An island is surrounded by water and is formed by connecting adjacent lands horizontally or vertically.",
    difficulty: "easy",
    category: "graphs",
    tags: ["graphs", "depth-first-search", "breadth-first-search", "easy"],
    sampleTestCases: [
      {
        input: '[["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]',
        output: "1",
      },
      {
        input: '[["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]',
        output: "3",
      },
    ],
    hiddenTestCases: [
      {
        input: '[["1"]]',
        output: "1",
      },
    ],
    starterCode: {
      java: "class Solution {\n    public int numIslands(char[][] grid) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    int numIslands(vector<vector<char>>& grid) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def numIslands(self, grid: List[List[str]]) -> int:\n        # Your code here\n        pass",
    },
    hints: [
      "Use DFS or BFS to explore each island",
      "Mark visited cells to avoid counting twice",
    ],
    solution:
      "Iterate through grid. When you find '1', increment counter and use DFS to mark all connected '1's as visited.",
    timeLimit: 2000,
  },

  // MEDIUM - Graphs
  {
    title: "Course Schedule",
    description:
      "There are a total of numCourses courses you have to take, labeled from 0 to numCourses - 1. You are given an array prerequisites where prerequisites[i] = [ai, bi] indicates that you must take course bi first if you want to take course ai. Return true if you can finish all courses. Otherwise, return false.",
    difficulty: "medium",
    category: "graphs",
    tags: ["graphs", "topological-sort", "depth-first-search", "medium"],
    sampleTestCases: [
      {
        input: "2\n[[1,0]]",
        output: "true",
      },
      {
        input: "2\n[[1,0],[0,1]]",
        output: "false",
      },
    ],
    hiddenTestCases: [
      {
        input: "3\n[[1,0],[2,1],[0,2]]",
        output: "false",
      },
    ],
    starterCode: {
      java: "class Solution {\n    public boolean canFinish(int numCourses, int[][] prerequisites) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def canFinish(self, numCourses: int, prerequisites: List[List[int]]) -> bool:\n        # Your code here\n        pass",
    },
    hints: [
      "This is a cycle detection problem in a directed graph",
      "Use DFS with three states: unvisited, visiting, visited",
    ],
    solution:
      "Build adjacency list. Use DFS to detect cycles. If cycle exists, return false. Otherwise return true.",
    timeLimit: 2000,
  },

  // HARD - Dynamic Programming
  {
    title: "Edit Distance",
    description:
      "Given two strings word1 and word2, return the minimum number of operations required to convert word1 to word2. You have the following three operations permitted on a word: Insert a character, Delete a character, Replace a character.",
    difficulty: "hard",
    category: "dynamic-programming",
    tags: ["dynamic-programming", "string", "hard"],
    sampleTestCases: [
      {
        input: "horse\nros",
        output: "3",
      },
      {
        input: "intention\nexecution",
        output: "5",
      },
    ],
    hiddenTestCases: [
      {
        input: "abc\nabc",
        output: "0",
      },
    ],
    starterCode: {
      java: "class Solution {\n    public int minDistance(String word1, String word2) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    int minDistance(string word1, string word2) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def minDistance(self, word1: str, word2: str) -> int:\n        # Your code here\n        pass",
    },
    hints: [
      "Use 2D DP table",
      "dp[i][j] = minimum operations to convert word1[0..i] to word2[0..j]",
      "Consider three operations: insert, delete, replace",
    ],
    solution:
      "Use 2D DP. If chars match, dp[i][j]=dp[i-1][j-1]. Else, dp[i][j]=1+min(insert, delete, replace).",
    timeLimit: 2000,
  },

  // MEDIUM - Hash Table
  {
    title: "Longest Substring Without Repeating Characters",
    description:
      "Given a string s, find the length of the longest substring without repeating characters.",
    difficulty: "medium",
    category: "strings",
    tags: ["strings", "hash-table", "sliding-window", "medium"],
    sampleTestCases: [
      {
        input: "abcabcbb",
        output: "3",
      },
      {
        input: "bbbbb",
        output: "1",
      },
    ],
    hiddenTestCases: [
      {
        input: "pwwkew",
        output: "3",
      },
    ],
    starterCode: {
      java: "class Solution {\n    public int lengthOfLongestSubstring(String s) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    int lengthOfLongestSubstring(string s) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def lengthOfLongestSubstring(self, s: str) -> int:\n        # Your code here\n        pass",
    },
    hints: [
      "Use sliding window technique",
      "Use hash set to track characters in current window",
      "Move left pointer when duplicate found",
    ],
    solution:
      "Use sliding window with hash set. Expand right, shrink left when duplicate found. Track max length.",
    timeLimit: 2000,
  },

  // EASY - Linked List
  {
    title: "Merge Two Sorted Lists",
    description:
      "You are given the heads of two sorted linked lists list1 and list2. Merge the two lists in a one sorted list. The list should be made by splicing together the nodes of the first two lists. Return the head of the merged linked list.",
    difficulty: "easy",
    category: "linked-list",
    tags: ["linked-list", "recursion", "easy"],
    sampleTestCases: [
      {
        input: "[1,2,4]\n[1,3,4]",
        output: "[1,1,2,3,4,4]",
      },
      {
        input: "[]\n[]",
        output: "[]",
      },
    ],
    hiddenTestCases: [
      {
        input: "[]\n[0]",
        output: "[0]",
      },
    ],
    starterCode: {
      java: "class Solution {\n    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def mergeTwoLists(self, list1: Optional[ListNode], list2: Optional[ListNode]) -> Optional[ListNode]:\n        # Your code here\n        pass",
    },
    hints: [
      "Use a dummy node to simplify logic",
      "Compare values and link smaller node",
    ],
    solution:
      "Use dummy node. Compare values, link smaller node, move pointer. Continue until one list is empty, then link remaining.",
    timeLimit: 2000,
  },

  // MEDIUM - Linked List
  {
    title: "Reverse Linked List II",
    description:
      "Given the head of a singly linked list and two integers left and right where left <= right, reverse the nodes of the list from position left to position right, and return the reversed list.",
    difficulty: "medium",
    category: "linked-list",
    tags: ["linked-list", "medium"],
    sampleTestCases: [
      {
        input: "[1,2,3,4,5]\n2\n4",
        output: "[1,4,3,2,5]",
      },
      {
        input: "[5]\n1\n1",
        output: "[5]",
      },
    ],
    hiddenTestCases: [
      {
        input: "[3,5]\n1\n2",
        output: "[5,3]",
      },
    ],
    starterCode: {
      java: "class Solution {\n    public ListNode reverseBetween(ListNode head, int left, int right) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    ListNode* reverseBetween(ListNode* head, int left, int right) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def reverseBetween(self, head: Optional[ListNode], left: int, right: int) -> Optional[ListNode]:\n        # Your code here\n        pass",
    },
    hints: [
      "Find the node before position left",
      "Reverse the sublist from left to right",
      "Reconnect the reversed part",
    ],
    solution:
      "Navigate to left-1. Reverse nodes from left to right. Reconnect with previous and next parts.",
    timeLimit: 2000,
  },

  // HARD - Strings
  {
    title: "Minimum Window Substring",
    description:
      "Given two strings s and t of lengths m and n respectively, return the minimum window substring of s such that every character in t (including duplicates) is included in the window. If there is no such substring, return the empty string ''.",
    difficulty: "hard",
    category: "strings",
    tags: ["strings", "hash-table", "sliding-window", "hard"],
    sampleTestCases: [
      {
        input: "ADOBECODEBANC\nABC",
        output: "BANC",
      },
      {
        input: "a\na",
        output: "a",
      },
    ],
    hiddenTestCases: [
      {
        input: "a\naa",
        output: "",
      },
    ],
    starterCode: {
      java: "class Solution {\n    public String minWindow(String s, String t) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    string minWindow(string s, string t) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def minWindow(self, s: str, t: str) -> str:\n        # Your code here\n        pass",
    },
    hints: [
      "Use sliding window with two hash maps",
      "Expand right until all characters are included",
      "Shrink left to find minimum window",
    ],
    solution:
      "Use sliding window. Count frequencies of t. Expand right, shrink left when valid. Track minimum window.",
    timeLimit: 2000,
  },

  // EASY - Stack
  {
    title: "Valid Parentheses",
    description:
      "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid. An input string is valid if: Open brackets must be closed by the same type of brackets. Open brackets must be closed in the correct order.",
    difficulty: "easy",
    category: "stack",
    tags: ["stack", "string", "easy"],
    sampleTestCases: [
      {
        input: "()",
        output: "true",
      },
      {
        input: "()[]{}",
        output: "true",
      },
      {
        input: "(]",
        output: "false",
      },
    ],
    hiddenTestCases: [
      {
        input: "([)]",
        output: "false",
      },
      {
        input: "{[]}",
        output: "true",
      },
    ],
    starterCode: {
      java: "class Solution {\n    public boolean isValid(String s) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    bool isValid(string s) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def isValid(self, s: str) -> bool:\n        # Your code here\n        pass",
    },
    hints: [
      "Use a stack",
      "Push opening brackets, pop and match closing brackets",
    ],
    solution:
      "Use stack. Push opening brackets. For closing brackets, pop and check if it matches. Stack should be empty at end.",
    timeLimit: 2000,
  },

  // MEDIUM - Binary Search
  {
    title: "Search in Rotated Sorted Array",
    description:
      "There is an integer array nums sorted in ascending order (with distinct values). Prior to being passed to your function, nums is possibly rotated at an unknown pivot index. Given the array nums after the possible rotation and an integer target, return the index of target if it is in nums, or -1 if it is not in nums.",
    difficulty: "medium",
    category: "arrays",
    tags: ["arrays", "binary-search", "medium"],
    sampleTestCases: [
      {
        input: "[4,5,6,7,0,1,2]\n0",
        output: "4",
      },
      {
        input: "[4,5,6,7,0,1,2]\n3",
        output: "-1",
      },
    ],
    hiddenTestCases: [
      {
        input: "[1]\n0",
        output: "-1",
      },
    ],
    starterCode: {
      java: "class Solution {\n    public int search(int[] nums, int target) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    int search(vector<int>& nums, int target) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def search(self, nums: List[int], target: int) -> int:\n        # Your code here\n        pass",
    },
    hints: [
      "Use modified binary search",
      "One half will always be sorted",
      "Check which half is sorted and if target is in that range",
    ],
    solution:
      "Modified binary search. Find which half is sorted. Check if target is in sorted half, adjust search accordingly.",
    timeLimit: 2000,
  },

  // HARD - Graphs
  {
    title: "Word Ladder",
    description:
      "A transformation sequence from word beginWord to word endWord using a dictionary wordList is a sequence of words beginWord -> s1 -> s2 -> ... -> sk such that every adjacent pair of words differs by a single letter. Return the length of the shortest transformation sequence from beginWord to endWord, or 0 if no such sequence exists.",
    difficulty: "hard",
    category: "graphs",
    tags: ["graphs", "breadth-first-search", "hard"],
    sampleTestCases: [
      {
        input: 'hit\ncog\n["hot","dot","dog","lot","log","cog"]',
        output: "5",
      },
      {
        input: 'hit\ncog\n["hot","dot","dog","lot","log"]',
        output: "0",
      },
    ],
    hiddenTestCases: [
      {
        input: 'hot\ndog\n["hot","dog"]',
        output: "0",
      },
    ],
    starterCode: {
      java: "class Solution {\n    public int ladderLength(String beginWord, String endWord, List<String> wordList) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    int ladderLength(string beginWord, string endWord, vector<string>& wordList) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def ladderLength(self, beginWord: str, endWord: str, wordList: List[str]) -> int:\n        # Your code here\n        pass",
    },
    hints: [
      "Use BFS to find shortest path",
      "Build a graph where edges connect words differing by one letter",
      "Use hash set for O(1) word lookup",
    ],
    solution:
      "Use BFS. For each word, generate all possible one-letter transformations. If in wordList, add to queue. Track levels.",
    timeLimit: 3000,
  },

  // MEDIUM - Backtracking
  {
    title: "Permutations",
    description:
      "Given an array nums of distinct integers, return all the possible permutations. You can return the answer in any order.",
    difficulty: "medium",
    category: "backtracking",
    tags: ["backtracking", "array", "medium"],
    sampleTestCases: [
      {
        input: "[1,2,3]",
        output: "[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]",
      },
      {
        input: "[0,1]",
        output: "[[0,1],[1,0]]",
      },
    ],
    hiddenTestCases: [
      {
        input: "[1]",
        output: "[[1]]",
      },
    ],
    starterCode: {
      java: "class Solution {\n    public List<List<Integer>> permute(int[] nums) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    vector<vector<int>> permute(vector<int>& nums) {\n        // Your code here\n    }\n};",
      python: "class Solution:\n    def permute(self, nums: List[int]) -> List[List[int]]:\n        # Your code here\n        pass",
    },
    hints: [
      "Use backtracking",
      "Build permutations by choosing one number at a time",
      "Track which numbers are used",
    ],
    solution:
      "Use backtracking. For each position, try all unused numbers. Backtrack when permutation is complete.",
    timeLimit: 2000,
  },
];

async function seedProblems() {
  try {
    await connectDB();

    // Clear existing problems
    await PracticeProblem.deleteMany({});
    console.log("🗑️  Cleared existing practice problems");

    // Insert new problems
    await PracticeProblem.insertMany(problems);
    console.log(`✅ Successfully seeded ${problems.length} practice problems!`);

    // Show stats
    const stats = {
      easy: problems.filter((p) => p.difficulty === "easy").length,
      medium: problems.filter((p) => p.difficulty === "medium").length,
      hard: problems.filter((p) => p.difficulty === "hard").length,
    };

    console.log("\n📊 Problem Statistics:");
    console.log(`   Easy: ${stats.easy}`);
    console.log(`   Medium: ${stats.medium}`);
    console.log(`   Hard: ${stats.hard}`);
    console.log(`   Total: ${problems.length}`);

    const categories = [...new Set(problems.map((p) => p.category))];
    console.log(`\n📁 Categories: ${categories.join(", ")}`);

    mongoose.connection.close();
  } catch (err) {
    console.error("❌ Error seeding problems:", err);
    process.exit(1);
  }
}

seedProblems();
