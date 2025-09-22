import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  AlertTriangle, 
  Users, 
  Activity, 
  Droplets, 
  Bell, 
  Menu,
  X,
  Plus,
  TrendingUp,
  Shield,
  Phone,
  Camera,
  Upload,
  Eye,
  Settings,
  LogOut,
  Globe,
  Wifi,
  WifiOff,
  Send,
  Check,
  User,
  FileText,
  BarChart3,
  Heart,
  Thermometer,
  Zap
} from 'lucide-react';

const HealthSurveillanceApp = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [userRole, setUserRole] = useState('admin');
  const [isOnline, setIsOnline] = useState(true);
  const [language, setLanguage] = useState('en');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [alerts, setAlerts] = useState([
    { id: 1, type: 'high', message: 'Potential cholera outbreak detected in Guwahati district', time: '2 hours ago', status: 'active' },
    { id: 2, type: 'medium', message: 'Water contamination reported in 3 villages', time: '4 hours ago', status: 'investigating' },
    { id: 3, type: 'low', message: 'Seasonal flu cases increasing', time: '6 hours ago', status: 'monitoring' }
  ]);
  const [reportData, setReportData] = useState({
    symptoms: '',
    location: '',
    waterQuality: '',
    photos: []
  });

  // Mock data for dashboard
  const dashboardStats = {
    totalCases: 1247,
    activeOutbreaks: 3,
    waterSources: 156,
    healthWorkers: 89
  };

  const recentReports = [
    { id: 1, reporter: 'ASHA Worker - Kamrup', symptoms: 'Diarrhea, Fever', location: 'Village A', status: 'verified' },
    { id: 2, reporter: 'Community Member', symptoms: 'Vomiting, Nausea', location: 'Village B', status: 'pending' },
    { id: 3, reporter: 'Health Clinic', symptoms: 'Abdominal pain', location: 'Village C', status: 'resolved' }
  ];

  const translations = {
    en: {
      dashboard: 'Dashboard',
      reports: 'Health Reports',
      alerts: 'Alerts',
      waterQuality: 'Water Quality',
      education: 'Health Education',
      settings: 'Settings',
      totalCases: 'Total Cases',
      activeOutbreaks: 'Active Outbreaks',
      waterSources: 'Water Sources',
      healthWorkers: 'Health Workers',
      reportSymptoms: 'Report Symptoms',
      selectLanguage: 'Select Language',
      offline: 'Offline Mode',
      online: 'Online'
    },
    hi: {
      dashboard: 'डैशबोर्ड',
      reports: 'स्वास्थ्य रिपोर्ट',
      alerts: 'अलर्ट',
      waterQuality: 'पानी की गुणवत्ता',
      education: 'स्वास्थ्य शिक्षा',
      settings: 'सेटिंग्स',
      totalCases: 'कुल मामले',
      activeOutbreaks: 'सक्रिय प्रकोप',
      waterSources: 'पानी के स्रोत',
      healthWorkers: 'स्वास्थ्य कर्मचारी',
      reportSymptoms: 'लक्षण रिपोर्ट करें',
      selectLanguage: 'भाषा चुनें',
      offline: 'ऑफलाइन मोड',
      online: 'ऑनलाइन'
    }
  };

  const t = (key) => translations[language][key] || key;

  // Sidebar Component
  const Sidebar = () => (
    <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-blue-900 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
      <div className="flex items-center justify-between h-16 px-4 bg-blue-800">
        <h1 className="text-xl font-bold text-white">JalRakshak</h1>
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white">
          <X size={24} />
        </button>
      </div>
      
      <nav className="mt-8">
        {[
          { id: 'dashboard', icon: BarChart3, label: t('dashboard') },
          { id: 'reports', icon: FileText, label: t('reports') },
          { id: 'alerts', icon: Bell, label: t('alerts') },
          { id: 'waterQuality', icon: Droplets, label: t('waterQuality') },
          { id: 'education', icon: Users, label: t('education') },
          { id: 'settings', icon: Settings, label: t('settings') }
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setCurrentPage(item.id);
              setSidebarOpen(false);
            }}
            className={`w-full flex items-center px-4 py-3 text-left hover:bg-blue-700 transition-colors ${
              currentPage === item.id ? 'bg-blue-700 border-r-4 border-blue-300' : 'text-blue-100'
            }`}
          >
            <item.icon className="mr-3" size={20} />
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );

  // Header Component
  const Header = () => (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="flex items-center justify-between h-16 px-4">
        <div className="flex items-center">
          <button 
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden mr-4 p-2 rounded-md hover:bg-gray-100"
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center space-x-4">
            <div className={`flex items-center px-3 py-1 rounded-full text-sm ${
              isOnline ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {isOnline ? <Wifi size={16} className="mr-1" /> : <WifiOff size={16} className="mr-1" />}
              {isOnline ? t('online') : t('offline')}
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <select 
            value={language} 
            onChange={(e) => setLanguage(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm"
          >
            <option value="en">English</option>
            <option value="hi">हिंदी</option>
          </select>
          
          <button className="p-2 rounded-full hover:bg-gray-100 relative">
            <Bell size={20} />
            {alerts.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {alerts.length}
              </span>
            )}
          </button>
          
          <button className="flex items-center space-x-2 p-2 rounded-md hover:bg-gray-100">
            <User size={20} />
            <span className="text-sm capitalize">{userRole}</span>
          </button>
        </div>
      </div>
    </header>
  );

  // Dashboard Component
  const Dashboard = () => (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">{t('dashboard')}</h1>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: t('totalCases'), value: dashboardStats.totalCases, icon: Activity, color: 'blue' },
          { title: t('activeOutbreaks'), value: dashboardStats.activeOutbreaks, icon: AlertTriangle, color: 'red' },
          { title: t('waterSources'), value: dashboardStats.waterSources, icon: Droplets, color: 'cyan' },
          { title: t('healthWorkers'), value: dashboardStats.healthWorkers, icon: Users, color: 'green' }
        ].map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <stat.icon className={`h-8 w-8 text-${stat.color}-600`} />
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Map Placeholder */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-xl font-semibold mb-4">Disease Outbreak Heatmap</h2>
        <div className="h-96 bg-gray-100 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <MapPin size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">Interactive map showing outbreak hotspots</p>
            <p className="text-sm text-gray-500 mt-2">Integrated with real-time data from field reports</p>
          </div>
        </div>
      </div>

      {/* Recent Reports */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-xl font-semibold mb-4">Recent Health Reports</h2>
        <div className="space-y-4">
          {recentReports.map((report) => (
            <div key={report.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex-1">
                <p className="font-medium">{report.reporter}</p>
                <p className="text-gray-600">{report.symptoms}</p>
                <p className="text-sm text-gray-500">{report.location}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm ${
                report.status === 'verified' ? 'bg-green-100 text-green-800' :
                report.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {report.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Health Reports Component
  const HealthReports = () => {
    const [formData, setFormData] = useState({
      patientAge: '',
      symptoms: [],
      severity: 'mild',
      location: '',
      waterSource: '',
      contactNumber: ''
    });

    const symptomOptions = [
      'Diarrhea', 'Vomiting', 'Fever', 'Abdominal Pain', 'Nausea', 'Dehydration', 'Headache', 'Fatigue'
    ];

    const handleSymptomChange = (symptom) => {
      setFormData(prev => ({
        ...prev,
        symptoms: prev.symptoms.includes(symptom)
          ? prev.symptoms.filter(s => s !== symptom)
          : [...prev.symptoms, symptom]
      }));
    };

    return (
      <div className="p-6 space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">{t('reports')}</h1>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-xl font-semibold mb-6">Submit Health Report</h2>
          
          <form className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Patient Age</label>
                <input
                  type="number"
                  value={formData.patientAge}
                  onChange={(e) => setFormData(prev => ({...prev, patientAge: e.target.value}))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter age"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Severity</label>
                <select
                  value={formData.severity}
                  onChange={(e) => setFormData(prev => ({...prev, severity: e.target.value}))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="mild">Mild</option>
                  <option value="moderate">Moderate</option>
                  <option value="severe">Severe</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Symptoms</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {symptomOptions.map(symptom => (
                  <label key={symptom} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.symptoms.includes(symptom)}
                      onChange={() => handleSymptomChange(symptom)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm">{symptom}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData(prev => ({...prev, location: e.target.value}))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Village/Area name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Water Source</label>
              <select
                value={formData.waterSource}
                onChange={(e) => setFormData(prev => ({...prev, waterSource: e.target.value}))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select water source</option>
                <option value="tube-well">Tube Well</option>
                <option value="hand-pump">Hand Pump</option>
                <option value="river">River</option>
                <option value="pond">Pond</option>
                <option value="piped">Piped Water</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Photo Upload</label>
              <div className="border-2 border-dashed border-gray-300 rounded-md p-6 text-center hover:border-blue-400 transition-colors">
                <Camera size={24} className="mx-auto text-gray-400 mb-2" />
                <p className="text-gray-600">Click to upload photos</p>
                <p className="text-sm text-gray-500">Support for multiple images</p>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
            >
              <Send size={20} />
              <span>Submit Report</span>
            </button>
          </form>
        </div>
      </div>
    );
  };

  // Alerts Component
  const AlertsPage = () => (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">{t('alerts')}</h1>
        <button className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 flex items-center space-x-2">
          <Plus size={20} />
          <span>Create Alert</span>
        </button>
      </div>
      
      <div className="space-y-4">
        {alerts.map((alert) => (
          <div key={alert.id} className={`p-6 rounded-lg border-l-4 ${
            alert.type === 'high' ? 'bg-red-50 border-red-500' :
            alert.type === 'medium' ? 'bg-yellow-50 border-yellow-500' :
            'bg-blue-50 border-blue-500'
          }`}>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <AlertTriangle size={20} className={
                    alert.type === 'high' ? 'text-red-600' :
                    alert.type === 'medium' ? 'text-yellow-600' :
                    'text-blue-600'
                  } />
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    alert.type === 'high' ? 'bg-red-200 text-red-800' :
                    alert.type === 'medium' ? 'bg-yellow-200 text-yellow-800' :
                    'bg-blue-200 text-blue-800'
                  }`}>
                    {alert.type.toUpperCase()}
                  </span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{alert.message}</h3>
                <p className="text-sm text-gray-600">{alert.time}</p>
              </div>
              <div className="flex items-center space-x-2">
                <button className="px-3 py-1 bg-white border border-gray-300 rounded-md text-sm hover:bg-gray-50">
                  View Details
                </button>
                <button className="px-3 py-1 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">
                  Take Action
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Water Quality Component
  const WaterQuality = () => (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">{t('waterQuality')}</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-xl font-semibold mb-4">Water Quality Testing</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">pH Level</label>
              <input
                type="number"
                step="0.1"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="6.5 - 8.5"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Turbidity (NTU)</label>
              <input
                type="number"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="< 5 NTU"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bacterial Presence</label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Select test result</option>
                <option value="negative">Negative</option>
                <option value="positive">Positive</option>
                <option value="inconclusive">Inconclusive</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Test Location</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="GPS coordinates or address"
              />
            </div>
            
            <button className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 transition-colors">
              Submit Test Results
            </button>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-xl font-semibold mb-4">Recent Test Results</h2>
          
          <div className="space-y-4">
            {[
              { location: 'Village A Well', ph: 7.2, turbidity: 2.1, bacteria: 'Negative', status: 'Safe' },
              { location: 'Village B Pond', ph: 8.9, turbidity: 8.5, bacteria: 'Positive', status: 'Contaminated' },
              { location: 'Village C Tube Well', ph: 6.8, turbidity: 1.2, bacteria: 'Negative', status: 'Safe' }
            ].map((result, index) => (
              <div key={index} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-medium">{result.location}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    result.status === 'Safe' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {result.status}
                  </span>
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>pH: {result.ph}</p>
                  <p>Turbidity: {result.turbidity} NTU</p>
                  <p>Bacteria: {result.bacteria}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // Health Education Component
  const HealthEducation = () => (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">{t('education')}</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          {
            title: 'Water Purification',
            description: 'Learn safe methods to purify water at home',
            icon: Droplets,
            color: 'blue',
            lessons: 5
          },
          {
            title: 'Hygiene Practices',
            description: 'Essential hygiene practices to prevent diseases',
            icon: Shield,
            color: 'green',
            lessons: 8
          },
          {
            title: 'Symptom Recognition',
            description: 'Identify early signs of water-borne diseases',
            icon: Heart,
            color: 'red',
            lessons: 6
          },
          {
            title: 'First Aid',
            description: 'Basic first aid for common health issues',
            icon: Zap,
            color: 'yellow',
            lessons: 4
          },
          {
            title: 'Nutrition',
            description: 'Maintaining nutrition during illness',
            icon: Activity,
            color: 'purple',
            lessons: 7
          },
          {
            title: 'Prevention',
            description: 'Community-level prevention strategies',
            icon: Users,
            color: 'indigo',
            lessons: 9
          }
        ].map((module, index) => (
          <div key={index} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
            <div className={`w-12 h-12 bg-${module.color}-100 rounded-lg flex items-center justify-center mb-4`}>
              <module.icon className={`text-${module.color}-600`} size={24} />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">{module.title}</h3>
            <p className="text-gray-600 text-sm mb-4">{module.description}</p>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">{module.lessons} lessons</span>
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                Start Learning →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Settings Component
  const Settings = () => (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">{t('settings')}</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-xl font-semibold mb-4">User Preferences</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
              <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी</option>
                <option value="as">অসমীয়া</option>
                <option value="bn">বাংলা</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Notification Preferences</label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input type="checkbox" className="rounded border-gray-300" defaultChecked />
                  <span className="ml-2 text-sm">Email notifications</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="rounded border-gray-300" defaultChecked />
                  <span className="ml-2 text-sm">SMS alerts</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="rounded border-gray-300" />
                  <span className="ml-2 text-sm">Push notifications</span>
                </label>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-xl font-semibold mb-4">System Configuration</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Data Sync Interval</label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="60">1 hour</option>
              </select>
            </div>
            
            <div>
              <label className="flex items-center">
                <input type="checkbox" className="rounded border-gray-300" defaultChecked />
                <span className="ml-2 text-sm">Offline mode enabled</span>
              </label>
            </div>
            
            <div>
              <label className="flex items-center">
                <input type="checkbox" className="rounded border-gray-300" />
                <span className="ml-2 text-sm">Auto-backup data</span>
              </label>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-200">
            <button className="w-full bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 transition-colors flex items-center justify-center space-x-2">
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Main render function
  const renderCurrentPage = () => {
    switch(currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'reports':
        return <HealthReports />;
      case 'alerts':
        return <AlertsPage />;
      case 'waterQuality':
        return <WaterQuality />;
      case 'education':
        return <HealthEducation />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-y-auto">
          {renderCurrentPage()}
        </main>
      </div>
      
      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default HealthSurveillanceApp;