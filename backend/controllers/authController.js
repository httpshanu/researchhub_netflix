const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../config/firebase');

exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const usersRef = db.collection('users');
    const snapshot = await usersRef.where('email', '==', email).get();

    if (!snapshot.empty) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUserRef = usersRef.doc();
    const newUser = {
      name,
      email,
      password: hashedPassword,
      interests: [],
      createdAt: new Date().toISOString()
    };

    await newUserRef.set(newUser);

    const token = jwt.sign({ id: newUserRef.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.status(201).json({ token, user: { id: newUserRef.id, name, email, interests: [] } });
  } catch (error) {
    res.status(500).json({ message: 'Error signing up', error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const usersRef = db.collection('users');
    const snapshot = await usersRef.where('email', '==', email).get();

    if (snapshot.empty) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    let userDoc;
    snapshot.forEach(doc => { userDoc = { id: doc.id, ...doc.data() }; });

    if (!(await bcrypt.compare(password, userDoc.password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: userDoc.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.status(200).json({ 
      token, 
      user: { id: userDoc.id, name: userDoc.name, email: userDoc.email, interests: userDoc.interests || [] } 
    });
  } catch (error) {
    res.status(500).json({ message: 'Error logging in', error: error.message });
  }
};
