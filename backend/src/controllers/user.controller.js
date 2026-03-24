import { User } from '../models/user.model.js';

// Get current user profile -> /api/users/profile
export const getUserProfile = async (req, res, next) => {
  try {
    res.json(req.user);

  } catch (error) {
    next(error);
  }
};

// Admin get all users -> /api/users
export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);

  } catch (error) {
    next(error);
  }
};