-- database_schema.sql
-- Complete database schema for Smart Health Surveillance System

-- Users table for authentication and role management
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'health_official', 'asha_worker', 'community_member')),
    phone VARCHAR(20),
    location TEXT,
    district VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(10),
    verified BOOLEAN DEFAULT FALSE,
    language_preference VARCHAR(10) DEFAULT 'en',
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Indexes for performance
    INDEX idx_users_email (email),
    INDEX idx_users_role (role),
    INDEX idx_users_location (location),
    INDEX idx_users_district (district)
);

-- Health reports table for storing symptom and case data
CREATE TABLE health_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id UUID NOT NULL REFERENCES users(id),
    patient_age INTEGER NOT NULL,
    patient_gender VARCHAR(10) CHECK (patient_gender IN ('male', 'female', 'other')),
    symptoms JSON NOT NULL, -- Array of symptoms
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('mild', 'moderate', 'severe', 'critical')),
    
    -- Location information
    location_address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    district VARCHAR(100),
    village VARCHAR(255),
    
    -- Water and environmental factors
    water_source VARCHAR(50) CHECK (water_source IN ('tube_well', 'hand_pump', 'river', 'pond', 'piped', 'other')),
    water_source_distance INTEGER, -- in meters
    sanitation_facilities BOOLEAN,
    
    -- Contact and identification
    contact_number VARCHAR(20),
    patient_id VARCHAR(50), -- Local patient identifier
    
    -- Media attachments
    photos JSON, -- Array of photo filenames
    audio_notes TEXT, -- Path to audio file if any
    
    -- Status and verification
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'investigating', 'resolved', 'false_positive')),
    ai_risk_score INTEGER DEFAULT 0 CHECK (ai_risk_score BETWEEN 0 AND 100),
    verified_by UUID REFERENCES users(id),
    verification_notes TEXT,
    
    -- Follow-up information
    treatment_given TEXT,
    outcome VARCHAR(50) CHECK (outcome IN ('recovered', 'referred', 'hospitalized', 'deceased', 'unknown')),
    follow_up_required BOOLEAN DEFAULT TRUE,
    follow_up_date DATE,
    
    -- Timestamps
    symptom_onset_date DATE,
    report_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Indexes
    INDEX idx_health_reports_reporter (reporter_id),
    INDEX idx_health_reports_status (status),
    INDEX idx_health_reports_location (latitude, longitude),
    INDEX idx_health_reports_district (district),
    INDEX idx_health_reports_date (report_date),
    INDEX idx_health_reports_symptoms USING GIN (symptoms),
    INDEX idx_health_reports_ai_score (ai_risk_score)
);

-- Water quality testing results
CREATE TABLE water_quality_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id UUID NOT NULL REFERENCES users(id),
    
    -- Location information
    source_name VARCHAR(255),
    source_type VARCHAR(50) CHECK (source_type IN ('tube_well', 'hand_pump', 'river', 'pond', 'lake', 'reservoir', 'piped', 'other')),
    location_address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    district VARCHAR(100),
    village VARCHAR(255),
    
    -- Test parameters
    test_date DATE DEFAULT CURRENT_DATE,
    test_time TIME,
    ph_level DECIMAL(4, 2),
    turbidity DECIMAL(6, 2), -- in NTU
    dissolved_oxygen DECIMAL(5, 2), -- in mg/L
    temperature DECIMAL(5, 2), -- in Celsius
    conductivity DECIMAL(8, 2), -- in µS/cm
    total_dissolved_solids DECIMAL(8, 2), -- in ppm
    
    -- Bacterial and biological tests
    bacterial_presence VARCHAR(20) CHECK (bacterial_presence IN ('negative', 'positive', 'inconclusive')),
    e_coli_count INTEGER, -- CFU/100ml
    coliform_count INTEGER, -- CFU/100ml
    
    -- Chemical parameters
    chlorine_residual DECIMAL(5, 2), -- in mg/L
    fluoride DECIMAL(5, 2), -- in mg/L
    arsenic DECIMAL(6, 3), -- in mg/L
    iron DECIMAL(6, 3), -- in mg/L
    nitrate DECIMAL(6, 2), -- in mg/L
    
    -- Test method and equipment
    test_method VARCHAR(50) CHECK (test_method IN ('field_kit', 'laboratory', 'iot_sensor', 'manual')),
    equipment_used VARCHAR(255),
    test_kit_batch VARCHAR(50),
    
    -- Quality assessment
    overall_status VARCHAR(20) DEFAULT 'safe' CHECK (overall_status IN ('safe', 'needs_monitoring', 'contaminated', 'unsafe')),
    contamination_type JSON, -- Array of contamination types
    health_risk_level VARCHAR(10) CHECK (health_risk_level IN ('low', 'medium', 'high', 'critical')),
    
    -- Documentation
    photos JSON, -- Array of photo filenames
    test_report_file VARCHAR(255),
    notes TEXT,
    
    -- Validation and follow-up
    verified_by UUID REFERENCES users(id),
    verification_date DATE,
    retest_required BOOLEAN DEFAULT FALSE,
    retest_date DATE,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Indexes
    INDEX idx_water_tests_reporter (reporter_id),
    INDEX idx_water_tests_location (latitude, longitude),
    INDEX idx_water_tests_district (district),
    INDEX idx_water_tests_status (overall_status),
    INDEX idx_water_tests_date (test_date),
    INDEX idx_water_tests_source_type (source_type)
);

-- Alerts and notifications system
CREATE TABLE alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    alert_type VARCHAR(20) NOT NULL CHECK (alert_type IN ('low', 'medium', 'high', 'critical')),
    category VARCHAR(50) NOT NULL CHECK (category IN ('outbreak', 'water_contamination', 'system', 'weather', 'public_health')),
    
    -- Affected area
    affected_district VARCHAR(100),
    affected_villages JSON, -- Array of village names
    affected_coordinates JSON, -- GeoJSON polygon or circle
    population_affected INTEGER,
    
    -- Alert details
    severity_score INTEGER CHECK (severity_score BETWEEN 0 AND 100),
    estimated_cases INTEGER,
    confirmed_cases INTEGER,
    
    -- Creator and authority
    created_by UUID NOT NULL REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    authority_level VARCHAR(50) CHECK (authority_level IN ('local', 'district', 'state', 'national')),
    
    -- Status and lifecycle
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('draft', 'active', 'resolved', 'dismissed', 'expired')),
    auto_resolve_at TIMESTAMP,
    
    -- Recipients and distribution
    target_roles JSON, -- Array of user roles
    specific_recipients JSON, -- Array of user IDs
    distribution_channels JSON, -- Array of channels: sms, email, push, announcement
    
    -- Response tracking
    responses JSON, -- Array of response objects
    actions_taken TEXT,
    resolution_notes TEXT,
    
    -- Timestamps
    issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP,
    resolved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Indexes
    INDEX idx_alerts_type (alert_type),
    INDEX idx_alerts_category (category),
    INDEX idx_alerts_status (status),
    INDEX idx_alerts_district (affected_district),
    INDEX idx_alerts_created_by (created_by),
    INDEX idx_alerts_issued_at (issued_at)
);

-- IoT sensor data for real-time monitoring
CREATE TABLE iot_sensor_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sensor_id VARCHAR(100) NOT NULL,
    sensor_type VARCHAR(50) NOT NULL CHECK (sensor_type IN ('water_quality', 'weather', 'air_quality', 'flow_rate')),
    
    -- Location
    location_name VARCHAR(255),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    district VARCHAR(100),
    
    -- Sensor readings (JSON for flexibility)
    readings JSON NOT NULL,
    
    -- Data quality
    data_quality_score INTEGER CHECK (data_quality_score BETWEEN 0 AND 100),
    calibration_date DATE,
    battery_level INTEGER CHECK (battery_level BETWEEN 0 AND 100),
    signal_strength INTEGER CHECK (signal_strength BETWEEN -100 AND 0),
    
    -- Timestamps
    reading_timestamp TIMESTAMP NOT NULL,
    received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Indexes
    INDEX idx_iot_sensor_id (sensor_id),
    INDEX idx_iot_sensor_type (sensor_type),
    INDEX idx_iot_location (latitude, longitude),
    INDEX idx_iot_timestamp (reading_timestamp),
    INDEX idx_iot_readings USING GIN (readings)
);

-- Health education content management
CREATE TABLE education_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    content_type VARCHAR(50) NOT NULL CHECK (content_type IN ('text', 'video', 'audio', 'interactive', 'infographic')),
    
    -- Content organization
    category VARCHAR(100) NOT NULL,
    subcategory VARCHAR(100),
    target_audience JSON, -- Array of target roles/demographics
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('basic', 'intermediate', 'advanced')),
    
    -- Multilingual support
    language VARCHAR(10) NOT NULL DEFAULT 'en',
    translations JSON, -- Object with language codes as keys
    
    -- Content files
    content_file VARCHAR(255),
    thumbnail_file VARCHAR(255),
    additional_files JSON, -- Array of file paths
    
    -- Metadata
    duration_minutes INTEGER, -- For video/audio content
    reading_time_minutes INTEGER, -- For text content
    keywords JSON, -- Array of keywords
    tags JSON, -- Array of tags
    
    -- Status and moderation
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'published', 'archived')),
    created_by UUID NOT NULL REFERENCES users(id),
    reviewed_by UUID REFERENCES users(id),
    
    -- Analytics
    view_count INTEGER DEFAULT 0,
    completion_rate DECIMAL(5, 2) DEFAULT 0, -- Percentage
    rating DECIMAL(3, 2) DEFAULT 0, -- Out of 5
    rating_count INTEGER DEFAULT 0,
    
    -- Timestamps
    published_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Indexes
    INDEX idx_education_category (category),
    INDEX idx_education_language (language),
    INDEX idx_education_status (status),
    INDEX idx_education_created_by (created_by),
    INDEX idx_education_keywords USING GIN (keywords)
);

-- User activity and engagement tracking
CREATE TABLE user_activity_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    activity_type VARCHAR(50) NOT NULL,
    activity_details JSON,
    
    -- Context
    ip_address INET,
    user_agent TEXT,
    device_type VARCHAR(50),
    location_context JSON,
    
    -- Timestamps
    activity_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Indexes
    INDEX idx_activity_user_id (user_id),
    INDEX idx_activity_type (activity_type),
    INDEX idx_activity_timestamp (activity_timestamp)
);

-- Outbreak investigation cases
CREATE TABLE outbreak_investigations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_number VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    
    -- Investigation details
    suspected_disease VARCHAR(100),
    outbreak_source VARCHAR(255),
    index_case_id UUID REFERENCES health_reports(id),
    
    -- Geographic scope
    affected_areas JSON, -- Array of areas
    epicenter_lat DECIMAL(10, 8),
    epicenter_lng DECIMAL(11, 8),
    
    -- Investigation team
    lead_investigator UUID NOT NULL REFERENCES users(id),
    investigation_team JSON, -- Array of user IDs
    
    -- Timeline
    detection_date DATE NOT NULL,
    investigation_start_date DATE NOT NULL,
    investigation_end_date DATE,
    
    -- Case counts
    suspected_cases INTEGER DEFAULT 0,
    probable_cases INTEGER DEFAULT 0,
    confirmed_cases INTEGER DEFAULT 0,
    deaths INTEGER DEFAULT 0,
    
    -- Investigation status
    status VARCHAR(30) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'closed', 'transferred')),
    priority VARCHAR(20) CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    
    -- Documentation
    investigation_report TEXT,
    recommendations JSON,
    control_measures JSON,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Indexes
    INDEX idx_outbreak_case_number (case_number),
    INDEX idx_outbreak_disease (suspected_disease),
    INDEX idx_outbreak_status (status),
    INDEX idx_outbreak_lead (lead_investigator),
    INDEX idx_outbreak_detection_date (detection_date),
    INDEX idx_outbreak_location (epicenter_lat, epicenter_lng)
);

-- SMS and notification logs
CREATE TABLE notification_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_type VARCHAR(20) NOT NULL CHECK (recipient_type IN ('user', 'phone', 'email')),
    recipient_id UUID REFERENCES users(id),
    recipient_contact VARCHAR(255), -- Phone number or email
    
    -- Message details
    message_type VARCHAR(50) NOT NULL CHECK (message_type IN ('alert', 'reminder', 'education', 'verification', 'report_status')),
    subject VARCHAR(255),
    message_content TEXT NOT NULL,
    message_language VARCHAR(10) DEFAULT 'en',
    
    -- Delivery details
    delivery_channel VARCHAR(20) NOT NULL CHECK (delivery_channel IN ('sms', 'email', 'push', 'voice')),
    delivery_status VARCHAR(20) DEFAULT 'pending' CHECK (delivery_status IN ('pending', 'sent', 'delivered', 'failed', 'bounced')),
    delivery_provider VARCHAR(50), -- Twilio, AWS SES, etc.
    provider_message_id VARCHAR(255),
    
    -- Context
    related_alert_id UUID REFERENCES alerts(id),
    related_report_id UUID REFERENCES health_reports(id),
    
    -- Timestamps
    scheduled_at TIMESTAMP,
    sent_at TIMESTAMP,
    delivered_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Indexes
    INDEX idx_notification_recipient (recipient_id),
    INDEX idx_notification_status (delivery_status),
    INDEX idx_notification_type (message_type),
    INDEX idx_notification_sent_at (sent_at)
);

-- System configuration and settings
CREATE TABLE system_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    config_key VARCHAR(100) UNIQUE NOT NULL,
    config_value JSON NOT NULL,
    config_description TEXT,
    config_category VARCHAR(50),
    
    -- Access control
    access_level VARCHAR(20) DEFAULT 'admin' CHECK (access_level IN ('public', 'user', 'admin', 'system')),
    editable BOOLEAN DEFAULT TRUE,
    
    -- Metadata
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Indexes
    INDEX idx_config_key (config_key),
    INDEX idx_config_category (config_category)
);

-- AI/ML model metadata and versioning
CREATE TABLE ml_models (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    model_name VARCHAR(100) NOT NULL,
    model_version VARCHAR(20) NOT NULL,
    model_type VARCHAR(50) NOT NULL CHECK (model_type IN ('outbreak_prediction', 'water_quality', 'risk_assessment', 'classification')),
    
    -- Model details
    algorithm VARCHAR(50),
    training_data_size INTEGER,
    accuracy_score DECIMAL(5, 4),
    precision_score DECIMAL(5, 4),
    recall_score DECIMAL(5, 4),
    f1_score DECIMAL(5, 4),
    
    -- Model files and configuration
    model_file_path VARCHAR(500),
    config_file_path VARCHAR(500),
    feature_importance JSON,
    hyperparameters JSON,
    
    -- Deployment
    status VARCHAR(20) DEFAULT 'trained' CHECK (status IN ('training', 'trained', 'deployed', 'retired')),
    deployed_at TIMESTAMP,
    deployment_environment VARCHAR(50),
    
    -- Performance monitoring
    prediction_count INTEGER DEFAULT 0,
    average_prediction_time DECIMAL(8, 2), -- in milliseconds
    error_rate DECIMAL(5, 4) DEFAULT 0,
    
    -- Metadata
    created_by UUID REFERENCES users(id),
    training_start_time TIMESTAMP,
    training_end_time TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Indexes
    INDEX idx_ml_model_name (model_name),
    INDEX idx_ml_model_type (model_type),
    INDEX idx_ml_model_status (status),
    UNIQUE INDEX idx_ml_model_name_version (model_name, model_version)
);

-- Data synchronization tracking for offline support
CREATE TABLE sync_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    
    -- Sync details
    table_name VARCHAR(100) NOT NULL,
    record_id UUID NOT NULL,
    operation VARCHAR(20) NOT NULL CHECK (operation IN ('create', 'update', 'delete')),
    data_payload JSON,
    
    -- Status tracking
    sync_status VARCHAR(20) DEFAULT 'pending' CHECK (sync_status IN ('pending', 'processing', 'completed', 'failed', 'conflict')),
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,
    
    -- Conflict resolution
    conflict_resolution VARCHAR(50) CHECK (conflict_resolution IN ('server_wins', 'client_wins', 'merge', 'manual')),
    conflict_data JSON,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP,
    
    -- Indexes
    INDEX idx_sync_user_id (user_id),
    INDEX idx_sync_status (sync_status),
    INDEX idx_sync_table_record (table_name, record_id),
    INDEX idx_sync_created_at (created_at)
);

-- Audit trail for data changes
CREATE TABLE audit_trail (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_name VARCHAR(100) NOT NULL,
    record_id UUID NOT NULL,
    operation VARCHAR(20) NOT NULL CHECK (operation IN ('create', 'update', 'delete')),
    
    -- Change details
    old_values JSON,
    new_values JSON,
    changed_fields JSON, -- Array of field names that changed
    
    -- Context
    user_id UUID REFERENCES users(id),
    ip_address INET,
    user_agent TEXT,
    session_id VARCHAR(255),
    
    -- Metadata
    change_reason VARCHAR(255),
    automated BOOLEAN DEFAULT FALSE,
    
    -- Timestamp
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Indexes
    INDEX idx_audit_table_record (table_name, record_id),
    INDEX idx_audit_user_id (user_id),
    INDEX idx_audit_operation (operation),
    INDEX idx_audit_created_at (created_at)
);

-- Views for common queries and reporting

-- View for active health reports with location details
CREATE VIEW active_health_reports AS
SELECT 
    hr.*,
    u.name as reporter_name,
    u.role as reporter_role,
    u.phone as reporter_phone,
    v.name as verifier_name
FROM health_reports hr
LEFT JOIN users u ON hr.reporter_id = u.id
LEFT JOIN users v ON hr.verified_by = v.id
WHERE hr.status IN ('pending', 'verified', 'investigating');

-- View for water quality summary by district
CREATE VIEW water_quality_summary AS
SELECT 
    district,
    COUNT(*) as total_tests,
    COUNT(CASE WHEN overall_status = 'safe' THEN 1 END) as safe_sources,
    COUNT(CASE WHEN overall_status = 'contaminated' THEN 1 END) as contaminated_sources,
    AVG(ph_level) as avg_ph,
    AVG(turbidity) as avg_turbidity,
    MAX(test_date) as latest_test_date
FROM water_quality_tests
WHERE test_date >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY district;

-- View for outbreak detection patterns
CREATE VIEW outbreak_patterns AS
SELECT 
    district,
    JSON_EXTRACT_SCALAR(symptoms, '$[0]') as primary_symptom,
    DATE(created_at) as report_date,
    COUNT(*) as case_count,
    AVG(ai_risk_score) as avg_risk_score
FROM health_reports
WHERE created_at >= CURRENT_DATE - INTERVAL '14 days'
    AND status IN ('verified', 'investigating')
GROUP BY district, primary_symptom, DATE(created_at)
HAVING case_count >= 3
ORDER BY report_date DESC, case_count DESC;

-- Stored procedures for common operations

DELIMITER //

-- Procedure to create automated alerts based on thresholds
CREATE PROCEDURE check_outbreak_thresholds()
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE district_name VARCHAR(100);
    DECLARE case_count INT;
    DECLARE symptom_pattern VARCHAR(255);
    
    DECLARE outbreak_cursor CURSOR FOR
        SELECT 
            district,
            COUNT(*) as cases,
            GROUP_CONCAT(DISTINCT JSON_EXTRACT_SCALAR(symptoms, '$[0]')) as symptoms
        FROM health_reports
        WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
            AND status IN ('verified', 'investigating')
            AND ai_risk_score >= 50
        GROUP BY district
        HAVING cases >= 5;
    
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;
    
    OPEN outbreak_cursor;
    
    read_loop: LOOP
        FETCH outbreak_cursor INTO district_name, case_count, symptom_pattern;
        
        IF done THEN
            LEAVE read_loop;
        END IF;
        
        -- Check if alert already exists for this district
        IF NOT EXISTS (
            SELECT 1 FROM alerts 
            WHERE affected_district = district_name 
                AND category = 'outbreak' 
                AND status = 'active'
                AND created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
        ) THEN
            -- Create new outbreak alert
            INSERT INTO alerts (
                title, message, alert_type, category, affected_district,
                severity_score, estimated_cases, status, target_roles,
                distribution_channels, created_at
            ) VALUES (
                CONCAT('Potential Outbreak Detected - ', district_name),
                CONCAT('Multiple cases (', case_count, ') with similar symptoms detected in ', district_name, '. Symptoms: ', symptom_pattern),
                'high',
                'outbreak',
                district_name,
                LEAST(case_count * 10, 100),
                case_count,
                'active',
                JSON_ARRAY('health_official', 'admin'),
                JSON_ARRAY('sms', 'email', 'push'),
                NOW()
            );
        END IF;
    END LOOP;
    
    CLOSE outbreak_cursor;
END //

-- Procedure to update AI risk scores
CREATE PROCEDURE update_ai_risk_scores()
BEGIN
    UPDATE health_reports hr
    SET ai_risk_score = (
        -- Base score from symptoms
        (CASE 
            WHEN JSON_CONTAINS(symptoms, '"diarrhea"') THEN 25
            ELSE 0
        END) +
        (CASE 
            WHEN JSON_CONTAINS(symptoms, '"vomiting"') THEN 20
            ELSE 0
        END) +
        (CASE 
            WHEN JSON_CONTAINS(symptoms, '"fever"') THEN 15
            ELSE 0
        END) +
        -- Severity multiplier
        (CASE severity
            WHEN 'severe' THEN 30
            WHEN 'moderate' THEN 20
            WHEN 'mild' THEN 10
            ELSE 0
        END) +
        -- Water source risk
        (CASE water_source
            WHEN 'pond' THEN 15
            WHEN 'river' THEN 12
            WHEN 'hand_pump' THEN 8
            WHEN 'tube_well' THEN 5
            WHEN 'piped' THEN 2
            ELSE 10
        END)
    )
    WHERE ai_risk_score = 0 OR updated_at < DATE_SUB(NOW(), INTERVAL 1 DAY);
END //

DELIMITER ;

-- Indexes for performance optimization
CREATE INDEX idx_health_reports_composite ON health_reports(district, status, report_date);
CREATE INDEX idx_water_quality_composite ON water_quality_tests(district, overall_status, test_date);
CREATE INDEX idx_alerts_composite ON alerts(category, status, issued_at);

-- Full-text search indexes
CREATE FULLTEXT INDEX idx_health_reports_symptoms ON health_reports(symptom_onset_date, verification_notes, treatment_given);
CREATE FULLTEXT INDEX idx_alerts_search ON alerts(title, message, actions_taken);

-- Trigger for updating timestamps
CREATE TRIGGER update_health_reports_timestamp
    BEFORE UPDATE ON health_reports
    FOR EACH ROW
    SET NEW.updated_at = CURRENT_TIMESTAMP;

CREATE TRIGGER update_water_quality_timestamp
    BEFORE UPDATE ON water_quality_tests
    FOR EACH ROW
    SET NEW.updated_at = CURRENT_TIMESTAMP;

CREATE TRIGGER update_alerts_timestamp
    BEFORE UPDATE ON alerts
    FOR EACH ROW
    SET NEW.updated_at = CURRENT_TIMESTAMP;

-- Insert default system configuration
INSERT INTO system_config (config_key, config_value, config_description, config_category) VALUES
('outbreak_threshold_cases', '5', 'Minimum number of cases to trigger outbreak alert', 'alerting'),
('outbreak_threshold_days', '7', 'Time window in days for outbreak detection', 'alerting'),
('water_contamination_ph_min', '6.5', 'Minimum safe pH level for water', 'water_quality'),
('water_contamination_ph_max', '8.5', 'Maximum safe pH level for water', 'water_quality'),
('water_contamination_turbidity_max', '5', 'Maximum safe turbidity level (NTU)', 'water_quality'),
('sms_provider', '"twilio"', 'SMS service provider', 'notifications'),
('supported_languages', '["en", "hi", "as", "bn"]', 'Supported languages for the system', 'localization'),
('ai_model_retrain_interval', '30', 'Days between AI model retraining', 'ai_ml'),
('data_retention_days', '2555', 'Days to retain historical data (7 years)', 'data_management');

-- Insert sample education content categories
INSERT INTO education_content (title, description, content_type, category, language, status, created_by) VALUES
('Water Purification Methods', 'Learn different methods to purify water at home', 'text', 'water_safety', 'en', 'published', (SELECT id FROM users WHERE role = 'admin' LIMIT 1)),
('Recognizing Waterborne Disease Symptoms', 'Identify early signs of waterborne diseases', 'video', 'health_awareness', 'en', 'published', (SELECT id FROM users WHERE role = 'admin' LIMIT 1)),
('Proper Hand Hygiene', 'Step-by-step guide to effective handwashing', 'interactive', 'hygiene', 'en', 'published', (SELECT id FROM users WHERE role = 'admin' LIMIT 1)),
('Community Sanitation Practices', 'Best practices for community-level sanitation', 'text', 'sanitation', 'en', 'published', (SELECT id FROM users WHERE role = 'admin' LIMIT 1)),
('Emergency Response Protocol', 'What to do during a health emergency', 'text', 'emergency', 'en', 'published', (SELECT id FROM users WHERE role = 'admin' LIMIT 1));

-- Performance monitoring queries (for admin dashboard)
-- These can be used as materialized views in production

-- Daily report summary
CREATE VIEW daily_report_summary AS
SELECT 
    DATE(created_at) as report_date,
    COUNT(*) as total_reports,
    COUNT(CASE WHEN status = 'verified' THEN 1 END) as verified_reports,
    COUNT(CASE WHEN severity = 'severe' THEN 1 END) as severe_cases,
    COUNT(DISTINCT district) as affected_districts,
    AVG(ai_risk_score) as avg_risk_score
FROM health_reports
WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
GROUP BY DATE(created_at)
ORDER BY report_date DESC;

-- System health metrics
CREATE VIEW system_health_metrics AS
SELECT 
    'health_reports' as table_name,
    COUNT(*) as total_records,
    COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR) THEN 1 END) as last_24h,
    COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 END) as last_7d
FROM health_reports
UNION ALL
SELECT 
    'water_quality_tests' as table_name,
    COUNT(*) as total_records,
    COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR) THEN 1 END) as last_24h,
    COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 END) as last_7d
FROM water_quality_tests
UNION ALL
SELECT 
    'alerts' as table_name,
    COUNT(*) as total_records,
    COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR) THEN 1 END) as last_24h,
    COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 END) as last_7d
FROM alerts;