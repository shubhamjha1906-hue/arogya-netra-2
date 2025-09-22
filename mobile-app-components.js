// App.js - Main React Native Application
import React, { useState, useEffect } from 'react';
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-netinfo/netinfo';
import { 
  StatusBar, 
  Alert, 
  Platform,
  PermissionsAndroid 
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Screens
import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import ReportScreen from './src/screens/ReportScreen';
import AlertsScreen from './src/screens/AlertsScreen';
import WaterTestScreen from './src/screens/WaterTestScreen';
import EducationScreen from './src/screens/EducationScreen';
import OfflineDataScreen from './src/screens/OfflineDataScreen';

// Services
import { AuthService } from './src/services/AuthService';
import { OfflineService } from './src/services/OfflineService';
import { NotificationService } from './src/services/NotificationService';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const MainTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName;
        
        switch (route.name) {
          case 'Dashboard':
            iconName = 'dashboard';
            break;
          case 'Report':
            iconName = 'add-circle';
            break;
          case 'Alerts':
            iconName = 'notifications';
            break;
          case 'WaterTest':
            iconName = 'water-drop';
            break;
          case 'Education':
            iconName = 'school';
            break;
          case 'Offline':
            iconName = 'cloud-off';
            break;
          default:
            iconName = 'help';
        }
        
        return <Icon name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#2196F3',
      tabBarInactiveTintColor: 'gray',
      headerShown: false,
    })}
  >
    <Tab.Screen name="Dashboard" component={DashboardScreen} />
    <Tab.Screen name="Report" component={ReportScreen} />
    <Tab.Screen name="Alerts" component={AlertsScreen} />
    <Tab.Screen name="WaterTest" component={WaterTestScreen} />
    <Tab.Screen name="Education" component={EducationScreen} />
    <Tab.Screen name="Offline" component={OfflineDataScreen} />
  </Tab.Navigator>
);

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    initializeApp();
    setupNetworkListener();
    requestPermissions();
    NotificationService.initialize();
  }, []);

  const initializeApp = async () => {
    try {
      // Check authentication status
      const token = await AsyncStorage.getItem('authToken');
      const userData = await AsyncStorage.getItem('userData');
      
      if (token && userData) {
        const user = JSON.parse(userData);
        setUser(user);
        setIsAuthenticated(true);
        
        // Initialize offline service
        await OfflineService.initialize(user.id);
      }
      
      setIsLoading(false);
    } catch (error) {
      console.error('App initialization error:', error);
      setIsLoading(false);
    }
  };

  const setupNetworkListener = () => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected);
      
      if (state.isConnected && isAuthenticated) {
        // Sync offline data when connection restored
        OfflineService.syncOfflineData();
      }
    });

    return unsubscribe;
  };

  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          PermissionsAndroid.PERMISSIONS.CAMERA,
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        ]);
        
        Object.keys(granted).forEach(permission => {
          if (granted[permission] !== PermissionsAndroid.RESULTS.GRANTED) {
            console.warn(`Permission ${permission} not granted`);
          }
        });
      } catch (error) {
        console.error('Permission request error:', error);
      }
    }
  };

  const handleLogin = async (userData, token) => {
    try {
      await AsyncStorage.setItem('authToken', token);
      await AsyncStorage.setItem('userData', JSON.stringify(userData));
      
      setUser(userData);
      setIsAuthenticated(true);
      
      // Initialize offline service for user
      await OfflineService.initialize(userData.id);
    } catch (error) {
      console.error('Login handling error:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.multiRemove(['authToken', 'userData']);
      await OfflineService.clearOfflineData();
      
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (isLoading) {
    return null; // You can add a splash screen component here
  }

  return (
    <NavigationContainer theme={DefaultTheme}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <Stack.Screen name="MainTabs">
            {() => <MainTabs />}
          </Stack.Screen>
        ) : (
          <Stack.Screen name="Login">
            {props => <LoginScreen {...props} onLogin={handleLogin} />}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;

// src/screens/ReportScreen.js - Health Report Submission
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import Geolocation from '@react-native-community/geolocation';
import { Picker } from '@react-native-picker/picker';

import { ApiService } from '../services/ApiService';
import { OfflineService } from '../services/OfflineService';

const ReportScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    patientAge: '',
    patientGender: '',
    symptoms: [],
    severity: 'mild',
    locationAddress: '',
    waterSource: '',
    contactNumber: '',
    notes: '',
  });
  
  const [location, setLocation] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const symptomOptions = [
    'Diarrhea', 'Vomiting', 'Fever', 'Abdominal Pain', 
    'Nausea', 'Dehydration', 'Headache', 'Fatigue',
    'Loss of Appetite', 'Muscle Aches'
  ];

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = () => {
    Geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        console.error('Location error:', error);
        Alert.alert('Location Error', 'Unable to get current location');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  const toggleSymptom = (symptom) => {
    setFormData(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptom)
        ? prev.symptoms.filter(s => s !== symptom)
        : [...prev.symptoms, symptom]
    }));
  };

  const selectPhoto = () => {
    Alert.alert(
      'Select Photo',
      'Choose photo source',
      [
        { text: 'Camera', onPress: () => openCamera() },
        { text: 'Gallery', onPress: () => openGallery() },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const openCamera = () => {
    const options = {
      mediaType: 'photo',
      quality: 0.7,
    };

    launchCamera(options, (response) => {
      if (response.assets && response.assets[0]) {
        setPhotos(prev => [...prev, response.assets[0]]);
      }
    });
  };

  const openGallery = () => {
    const options = {
      mediaType: 'photo',
      quality: 0.7,
      selectionLimit: 5,
    };

    launchImageLibrary(options, (response) => {
      if (response.assets) {
        setPhotos(prev => [...prev, ...response.assets]);
      }
    });
  };

  const submitReport = async () => {
    // Validate form
    if (!formData.patientAge || formData.symptoms.length === 0) {
      Alert.alert('Validation Error', 'Please fill in required fields');
      return;
    }

    setIsSubmitting(true);

    try {
      const reportData = {
        ...formData,
        patientAge: parseInt(formData.patientAge),
        location: {
          address: formData.locationAddress,
          coordinates: location,
        },
        photos: photos.map(photo => photo.uri),
      };

      const result = await ApiService.submitHealthReport(reportData);
      
      if (result.success) {
        Alert.alert(
          'Success',
          'Health report submitted successfully',
          [{ text: 'OK', onPress: () => navigation.navigate('Dashboard') }]
        );
        resetForm();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Report submission error:', error);
      
      // Save to offline storage
      try {
        await OfflineService.saveHealthReport(reportData);
        Alert.alert(
          'Saved Offline',
          'Report saved locally and will be submitted when online'
        );
        resetForm();
      } catch (offlineError) {
        console.error('Offline save error:', offlineError);
        Alert.alert('Error', 'Failed to submit or save report');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      patientAge: '',
      patientGender: '',
      symptoms: [],
      severity: 'mild',
      locationAddress: '',
      waterSource: '',
      contactNumber: '',
      notes: '',
    });
    setPhotos([]);
    getCurrentLocation();
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Submit Health Report</Text>
      
      {/* Patient Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Patient Information</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Patient Age *"
          value={formData.patientAge}
          onChangeText={(text) => setFormData(prev => ({...prev, patientAge: text}))}
          keyboardType="numeric"
        />
        
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={formData.patientGender}
            onValueChange={(value) => setFormData(prev => ({...prev, patientGender: value}))}
          >
            <Picker.Item label="Select Gender" value="" />
            <Picker.Item label="Male" value="male" />
            <Picker.Item label="Female" value="female" />
            <Picker.Item label="Other" value="other" />