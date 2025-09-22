# ai_model.py - AI/ML Model for Disease Outbreak Prediction
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import classification_report, accuracy_score
import joblib
import datetime
from typing import Dict, List, Tuple
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class OutbreakPredictionModel:
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.label_encoders = {}
        self.feature_columns = [
            'symptom_diarrhea', 'symptom_vomiting', 'symptom_fever', 
            'symptom_abdominal_pain', 'symptom_nausea', 'symptom_dehydration',
            'water_ph', 'water_turbidity', 'bacterial_presence',
            'population_density', 'season', 'rainfall', 'temperature',
            'sanitation_score', 'water_source_type', 'distance_to_health_center'
        ]
        
    def preprocess_data(self, data: pd.DataFrame) -> pd.DataFrame:
        """Preprocess the input data for training or prediction"""
        processed_data = data.copy()
        
        # Handle categorical variables
        categorical_columns = ['bacterial_presence', 'season', 'water_source_type']
        for col in categorical_columns:
            if col in processed_data.columns:
                if col not in self.label_encoders:
                    self.label_encoders[col] = LabelEncoder()
                    processed_data[col] = self.label_encoders[col].fit_transform(processed_data[col].astype(str))
                else:
                    processed_data[col] = self.label_encoders[col].transform(processed_data[col].astype(str))
        
        # Handle missing values
        processed_data = processed_data.fillna(processed_data.mean())
        
        # Create symptom features (binary encoding)
        symptom_columns = ['symptom_diarrhea', 'symptom_vomiting', 'symptom_fever', 
                          'symptom_abdominal_pain', 'symptom_nausea', 'symptom_dehydration']
        
        if 'symptoms' in processed_data.columns:
            for symptom_col in symptom_columns:
                symptom_name = symptom_col.replace('symptom_', '')
                processed_data[symptom_col] = processed_data['symptoms'].str.contains(
                    symptom_name, case=False, na=False).astype(int)
        
        return processed_data
    
    def generate_synthetic_data(self, n_samples: int = 10000) -> pd.DataFrame:
        """Generate synthetic training data for the model"""
        np.random.seed(42)
        
        data = {
            'symptom_diarrhea': np.random.binomial(1, 0.3, n_samples),
            'symptom_vomiting': np.random.binomial(1, 0.25, n_samples),
            'symptom_fever': np.random.binomial(1, 0.4, n_samples),
            'symptom_abdominal_pain': np.random.binomial(1, 0.35, n_samples),
            'symptom_nausea': np.random.binomial(1, 0.2, n_samples),
            'symptom_dehydration': np.random.binomial(1, 0.15, n_samples),
            'water_ph': np.random.normal(7.2, 0.8, n_samples),
            'water_turbidity': np.random.exponential(3, n_samples),
            'bacterial_presence': np.random.choice(['negative', 'positive', 'inconclusive'], n_samples),
            'population_density': np.random.normal(500, 200, n_samples),
            'season': np.random.choice(['monsoon', 'post_monsoon', 'winter', 'summer'], n_samples),
            'rainfall': np.random.exponential(10, n_samples),
            'temperature': np.random.normal(28, 5, n_samples),
            'sanitation_score': np.random.normal(60, 20, n_samples),
            'water_source_type': np.random.choice(['tube_well', 'hand_pump', 'river', 'pond', 'piped'], n_samples),
            'distance_to_health_center': np.random.exponential(5, n_samples)
        }
        
        df = pd.DataFrame(data)
        
        # Create target variable (outbreak probability)
        # Higher risk factors increase outbreak probability
        risk_score = (
            df['symptom_diarrhea'] * 20 +
            df['symptom_vomiting'] * 15 +
            df['symptom_fever'] * 10 +
            (df['bacterial_presence'] == 'positive').astype(int) * 30 +
            (df['water_ph'] < 6.5).astype(int) * 15 +
            (df['water_ph'] > 8.5).astype(int) * 15 +
            (df['water_turbidity'] > 5).astype(int) * 20 +
            (df['season'] == 'monsoon').astype(int) * 10 +
            (df['sanitation_score'] < 40).astype(int) * 15
        )
        
        # Convert risk score to probability
        outbreak_prob = 1 / (1 + np.exp(-(risk_score - 50) / 10))
        df['outbreak'] = np.random.binomial(1, outbreak_prob, n_samples)
        
        return df
    
    def train_model(self, data: pd.DataFrame = None):
        """Train the outbreak prediction model"""
        if data is None:
            logger.info("Generating synthetic training data...")
            data = self.generate_synthetic_data()
        
        logger.info("Preprocessing data...")
        processed_data = self.preprocess_data(data)
        
        # Prepare features and target
        X = processed_data[self.feature_columns]
        y = processed_data['outbreak']
        
        # Scale features
        X_scaled = self.scaler.fit_transform(X)
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X_scaled, y, test_size=0.2, random_state=42, stratify=y
        )
        
        # Train ensemble model
        logger.info("Training Random Forest model...")
        rf_model = RandomForestClassifier(
            n_estimators=100,
            max_depth=10,
            random_state=42,
            class_weight='balanced'
        )
        
        gb_model = GradientBoostingClassifier(
            n_estimators=100,
            max_depth=6,
            random_state=42
        )
        
        # Train both models
        rf_model.fit(X_train, y_train)
        gb_model.fit(X_train, y_train)
        
        # Evaluate models
        rf_score = accuracy_score(y_test, rf_model.predict(X_test))
        gb_score = accuracy_score(y_test, gb_model.predict(X_test))
        
        logger.info(f"Random Forest Accuracy: {rf_score:.3f}")
        logger.info(f"Gradient Boosting Accuracy: {gb_score:.3f}")
        
        # Select best model
        if rf_score >= gb_score:
            self.model = rf_model
            logger.info("Selected Random Forest as