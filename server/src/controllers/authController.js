import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const createToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

const publicUser = ({ _id, name, email, role }) => ({ id: _id, name, email, role });

export const register = async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (typeof name !== 'string' || !name.trim() || name.trim().length > 60) {
    return res.status(400).json({ message: 'Name is required (up to 60 characters)' });
  }
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email.trim())) {
    return res.status(400).json({ message: 'A valid email is required' });
  }
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: 'Password must be 8 to 72 characters' });
  }

  if (await User.exists({ email: email.trim().toLowerCase() })) {
    return res.status(409).json({ message: 'Email is already registered' });
  }

  // The first account becomes Admin. The role is never taken from the request.
  const role = (await User.exists({})) ? 'Engineer' : 'Admin';
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email: email.trim(), passwordHash, role });

  res.status(201).json({ token: createToken(user), user: publicUser(user) });
};

export const login = async (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');

  // Same message for both cases, so nobody can tell which emails exist
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  res.json({ token: createToken(user), user: publicUser(user) });
};