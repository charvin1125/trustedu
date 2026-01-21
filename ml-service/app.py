from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import joblib
import os

app = Flask(__name__)
CORS(app)

# Global model variable
model = None

def create_sample_model():
    """Create a sample model for demo purposes"""
    print("Creating sample ML model...")
    
    # Generate synthetic training data
    np.random.seed(42)
    n_samples = 1000
    
    # Features: attendance, assignment_score, quiz_avg, participation, study_hours
    X = np.random.rand(n_samples, 5)
    X[:, 0] = X[:, 0] * 100  # attendance (0-100)
    X[:, 1] = X[:, 1] * 100  # assignment score (0-100)
    X[:, 2] = X[:, 2] * 100  # quiz average (0-100)
    X[:, 3] = X[:, 3] * 10   # participation (0-10)
    X[:, 4] = X[:, 4] * 20   # study hours per week (0-20)
    
    # Target: will_pass (1) or will_fail (0)
    # Higher scores = higher probability of passing
    scores = (X[:, 0] * 0.2 + X[:, 1] * 0.3 + X[:, 2] * 0.3 + 
              X[:, 3] * 0.1 + X[:, 4] * 0.1)
    y = (scores > 50).astype(int)
    
    # Train model
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)
    
    # Calculate accuracy
    accuracy = model.score(X_test, y_test)
    print(f"Model trained with accuracy: {accuracy:.2f}")
    
    # Save model
    os.makedirs('models', exist_ok=True)
    joblib.dump(model, 'models/performance_model.pkl')
    print("Model saved to models/performance_model.pkl")
    
    return model

def load_or_create_model():
    """Load existing model or create new one"""
    global model
    
    model_path = 'models/performance_model.pkl'
    
    if os.path.exists(model_path):
        print("Loading existing model...")
        model = joblib.load(model_path)
        print("Model loaded successfully")
    else:
        print("No existing model found, creating new one...")
        model = create_sample_model()

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'message': 'ML Service is running',
        'model_loaded': model is not None
    })

@app.route('/predict', methods=['POST'])
def predict():
    """
    Predict student performance
    Expected input: {
        "features": {
            "attendance": 85,
            "assignment_score": 78,
            "quiz_avg": 82,
            "participation": 7,
            "study_hours": 12
        }
    }
    """
    try:
        data = request.json
        features = data['features']
        
        # Convert to numpy array
        X = np.array([[
            features['attendance'],
            features['assignment_score'],
            features['quiz_avg'],
            features['participation'],
            features['study_hours']
        ]])
        
        # Make prediction
        prediction = model.predict(X)[0]
        probability = model.predict_proba(X)[0]
        confidence = float(max(probability))
        
        # Get feature importance from the model
        feature_names = ['attendance', 'assignment_score', 'quiz_avg', 
                        'participation', 'study_hours']
        feature_importance = model.feature_importances_
        
        # Create explanation based on feature importance
        explanation = {
            feature: float(importance)
            for feature, importance in zip(feature_names, feature_importance)
        }
        
        result = {
            'prediction': 'Pass' if prediction == 1 else 'Fail',
            'confidence': confidence,
            'probability_pass': float(probability[1]),
            'probability_fail': float(probability[0]),
            'explanation': explanation
        }
        
        return jsonify(result)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/detect-bias', methods=['POST'])
def detect_bias():
    """
    Detect bias in predictions
    Expected input: {
        "predictions": [
            {"student_id": "1", "prediction": 0.85, "gender": "female"},
            {"student_id": "2", "prediction": 0.78, "gender": "male"},
            ...
        ],
        "demographics": "gender"
    }
    """
    try:
        data = request.json
        predictions = pd.DataFrame(data['predictions'])
        demographic_field = data.get('demographics', 'gender')
        
        # Calculate average predictions by demographic group
        group_stats = predictions.groupby(demographic_field)['prediction'].agg(['mean', 'count'])
        
        # Simple bias detection: check if difference between groups > threshold
        max_diff = group_stats['mean'].max() - group_stats['mean'].min()
        threshold = 0.1  # 10% difference
        
        bias_detected = max_diff > threshold
        
        # Determine severity
        if max_diff > 0.2:
            severity = 'high'
        elif max_diff > 0.1:
            severity = 'medium'
        else:
            severity = 'low'
        
        result = {
            'biasDetected': bias_detected,
            'biasType': demographic_field,
            'severity': severity if bias_detected else 'none',
            'details': {
                'max_difference': float(max_diff),
                'group_statistics': group_stats.to_dict(),
                'threshold': threshold
            }
        }
        
        return jsonify(result)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("=" * 50)
    print("TrustEdu ML Service Starting...")
    print("=" * 50)
    
    # Load or create model
    load_or_create_model()
    
    print("\n" + "=" * 50)
    print("ML Service ready on port 5001")
    print("Health check: http://localhost:5001/health")
    print("=" * 50 + "\n")
    
    app.run(host='0.0.0.0', port=5001, debug=True)
