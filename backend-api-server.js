// server.js - Main Express Server
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/health_surveillance', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['admin', 'health_official', 'asha_worker', 'community_member'], 
    default: 'community_member' 
  },
  phone: String,
  location: String,
  verified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Health Report Schema
const healthReportSchema = new mongoose.Schema({
  reporterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  patientAge: { type: Number, required: true },
  symptoms: [{ type: String }],
  severity: { type: String, enum: ['mild', 'moderate', 'severe'], default: 'mild' },
  location: {
    address: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  waterSource: String,
  contactNumber: String,
  photos: [String],
  status: { 
    type: String, 
    enum: ['pending', 'verified', 'investigating', 'resolved'], 
    default: 'pending' 
  },
  aiRiskScore: { type: Number, default: 0 },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const HealthReport = mongoose.model('HealthReport', healthReportSchema);

// Water Quality Schema
const waterQualitySchema = new mongoose.Schema({
  reporterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  location: {
    address: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  testDate: { type: Date, default: Date.now },
  ph: Number,
  turbidity: Number,
  bacterialPresence: { type: String, enum: ['negative', 'positive', 'inconclusive'] },
  temperature: Number,
  dissolvedOxygen: Number,
  notes: String,
  photos: [String],
  status: { type: String, enum: ['safe', 'contaminated', 'needs_retest'], default: 'safe' },
  createdAt: { type: Date, default: Date.now }
});

const WaterQuality = mongoose.model('WaterQuality', waterQualitySchema);

// Alert Schema
const alertSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  category: { type: String, enum: ['outbreak', 'water_contamination', 'system', 'weather'] },
  affectedArea: {
    district: String,
    coordinates: {
      lat: Number,
      lng: Number
    },
    radius: Number
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['active', 'resolved', 'dismissed'], default: 'active' },
  recipients: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  responses: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    action: String,
    timestamp: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now },
  resolvedAt: Date
});

const Alert = mongoose.model('Alert', alertSchema);

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.sendStatus(401);
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Routes

// Authentication Routes
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password, role, phone, location } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role,
      phone,
      location
    });

    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Health Report Routes
app.post('/api/health-reports', authenticateToken, upload.array('photos', 5), async (req, res) => {
  try {
    const { patientAge, symptoms, severity, location, waterSource, contactNumber } = req.body;
    
    const photos = req.files ? req.files.map(file => file.filename) : [];

    const healthReport = new HealthReport({
      reporterId: req.user.userId,
      patientAge: parseInt(patientAge),
      symptoms: Array.isArray(symptoms) ? symptoms : symptoms.split(','),
      severity,
      location: typeof location === 'string' ? JSON.parse(location) : location,
      waterSource,
      contactNumber,
      photos,
      aiRiskScore: calculateRiskScore(symptoms, severity, waterSource) // AI/ML integration point
    });

    await healthReport.save();

    // Check for outbreak patterns (AI/ML integration point)
    await checkOutbreakPatterns(healthReport);

    res.status(201).json({
      message: 'Health report submitted successfully',
      report: healthReport
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/health-reports', authenticateToken, async (req, res) => {
  try {
    const { status, severity, location, limit = 50, page = 1 } = req.query;
    
    let query = {};
    
    // Role-based access control
    if (req.user.role === 'community_member') {
      query.reporterId = req.user.userId;
    } else if (req.user.role === 'asha_worker') {
      // ASHA workers can see reports from their assigned area
      const user = await User.findById(req.user.userId);
      query['location.address'] = new RegExp(user.location, 'i');
    }

    if (status) query.status = status;
    if (severity) query.severity = severity;
    if (location) query['location.address'] = new RegExp(location, 'i');

    const reports = await HealthReport.find(query)
      .populate('reporterId', 'name role location')
      .populate('verifiedBy', 'name role')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await HealthReport.countDocuments(query);

    res.json({
      reports,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Water Quality Routes
app.post('/api/water-quality', authenticateToken, upload.array('photos', 3), async (req, res) => {
  try {
    const { location, ph, turbidity, bacterialPresence, temperature, dissolvedOxygen, notes } = req.body;
    
    const photos = req.files ? req.files.map(file => file.filename) : [];

    const waterQuality = new WaterQuality({
      reporterId: req.user.userId,
      location: typeof location === 'string' ? JSON.parse(location) : location,
      ph: parseFloat(ph),
      turbidity: parseFloat(turbidity),
      bacterialPresence,
      temperature: parseFloat(temperature),
      dissolvedOxygen: parseFloat(dissolvedOxygen),
      notes,
      photos,
      status: determineWaterStatus(ph, turbidity, bacterialPresence)
    });

    await waterQuality.save();

    // Check if contamination alert should be triggered
    if (waterQuality.status === 'contaminated') {
      await createContaminationAlert(waterQuality);
    }

    res.status(201).json({
      message: 'Water quality data submitted successfully',
      data: waterQuality
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/water-quality', authenticateToken, async (req, res) => {
  try {
    const { status, location, limit = 50, page = 1 } = req.query;
    
    let query = {};
    
    if (status) query.status = status;
    if (location) query['location.address'] = new RegExp(location, 'i');

    const waterTests = await WaterQuality.find(query)
      .populate('reporterId', 'name role location')
      .sort({ testDate: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await WaterQuality.countDocuments(query);

    res.json({
      waterTests,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Alert Routes
app.post('/api/alerts', authenticateToken, async (req, res) => {
  try {
    const { title, message, type, category, affectedArea, recipients } = req.body;

    // Only health officials and admins can create alerts
    if (!['health_official', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Unauthorized to create alerts' });
    }

    const alert = new Alert({
      title,
      message,
      type,
      category,
      affectedArea,
      createdBy: req.user.userId,
      recipients: recipients || []
    });

    await alert.save();

    // Send notifications (integrate with SMS/Email services)
    await sendAlertNotifications(alert);

    res.status(201).json({
      message: 'Alert created successfully',
      alert
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/alerts', authenticateToken, async (req, res) => {
  try {
    const { status, type, limit = 20, page = 1 } = req.query;
    
    let query = {};
    
    if (status) query.status = status;
    if (type) query.type = type;

    const alerts = await Alert.find(query)
      .populate('createdBy', 'name role')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    res.json({ alerts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Dashboard Analytics Routes
app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    const totalReports = await HealthReport.countDocuments();
    const activeAlerts = await Alert.countDocuments({ status: 'active' });
    const waterSourcesTested = await WaterQuality.countDocuments();
    const registeredUsers = await User.countDocuments({ role: { $in: ['asha_worker', 'health_official'] } });

    // Calculate outbreak predictions (AI/ML integration point)
    const outbreakPredictions = await generateOutbreakPredictions();

    res.json({
      totalReports,
      activeAlerts,
      waterSourcesTested,
      registeredUsers,
      outbreakPredictions
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// AI/ML Helper Functions (placeholder implementations)
function calculateRiskScore(symptoms, severity, waterSource) {
  let score = 0;
  
  // Risk based on symptoms
  const highRiskSymptoms = ['diarrhea', 'vomiting', 'fever'];
  const symptomArray = Array.isArray(symptoms) ? symptoms : symptoms.split(',');
  const highRiskCount = symptomArray.filter(s => 
    highRiskSymptoms.some(hrs => s.toLowerCase().includes(hrs.toLowerCase()))
  ).length;
  
  score += highRiskCount * 20;
  
  // Risk based on severity
  const severityScores = { mild: 10, moderate: 30, severe: 50 };
  score += severityScores[severity] || 0;
  
  // Risk based on water source
  const waterSourceRisk = { 'pond': 30, 'river': 25, 'hand-pump': 15, 'tube-well': 10, 'piped': 5 };
  score += waterSourceRisk[waterSource] || 0;
  
  return Math.min(score, 100);
}

function determineWaterStatus(ph, turbidity, bacterialPresence) {
  if (bacterialPresence === 'positive' || ph < 6.5 || ph > 8.5 || turbidity > 5) {
    return 'contaminated';
  } else if (turbidity > 2 || ph < 7 || ph > 8) {
    return 'needs_retest';
  }
  return 'safe';
}

async function checkOutbreakPatterns(newReport) {
  // AI/ML implementation would go here
  // For now, simple pattern detection
  const recentReports = await HealthReport.find({
    'location.address': new RegExp(newReport.location.address, 'i'),
    createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }, // Last 7 days
    symptoms: { $in: newReport.symptoms }
  });

  if (recentReports.length >= 5) {
    // Potential outbreak detected
    await createOutbreakAlert(newReport.location, newReport.symptoms);
  }
}

async function createOutbreakAlert(location, symptoms) {
  const alert = new Alert({
    title: 'Potential Disease Outbreak Detected',
    message: `Multiple cases with similar symptoms (${symptoms.join(', ')}) reported in ${location.address}`,
    type: 'high',
    category: 'outbreak',
    affectedArea: {
      district: location.address,
      coordinates: location.coordinates
    }
  });

  await alert.save();
  await sendAlertNotifications(alert);
}

async function createContaminationAlert(waterQuality) {
  const alert = new Alert({
    title: 'Water Contamination Detected',
    message: `Water contamination found at ${waterQuality.location.address}. Immediate action required.`,
    type: 'high',
    category: 'water_contamination',
    affectedArea: {
      district: waterQuality.location.address,
      coordinates: waterQuality.location.coordinates
    }
  });

  await alert.save();
  await sendAlertNotifications(alert);
}

async function sendAlertNotifications(alert) {
  // Integrate with SMS service (Twilio, etc.) and email service
  console.log('Sending notifications for alert:', alert.title);
  // Implementation would include SMS and email sending
}

async function generateOutbreakPredictions() {
  // AI/ML model integration would go here
  // Return mock predictions for now
  return {
    nextWeekRisk: 'medium',
    affectedAreas: ['Kamrup', 'Nagaon'],
    recommendedActions: ['Increase water testing', 'Deploy mobile health units']
  };
}

// Start server
app.listen(PORT, () => {
  console.log(`Health Surveillance API server running on port ${PORT}`);
});

module.exports = app;