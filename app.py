from flask import Flask, jsonify, request
from flask_cors import CORS
import pandas as pd
import numpy as np

app = Flask(__name__)
# This tells Python: "Trust connections coming from localhost:3000"
CORS(app, resources={r"/api/*": {"origins": "http://localhost:3000"}})

# --- 1. Load Data ---
import os # Add this import at the top of your file

def load_data():
    try:
        # Check if files are in the current directory or a 'data' subdirectory
        prefix = ""
        if not os.path.exists("enrollment.csv"):
            if os.path.exists("data/enrollment.csv"):
                prefix = "data/"
            else:
                print("❌ Files not found! Please ensure 'enrollment.csv' is in the folder.")
                return pd.DataFrame(), pd.DataFrame(), pd.DataFrame()

        # Load files using the detected path prefix
        enrolment_df = pd.read_csv(f"{prefix}enrollment.csv", sep="\t")
        demographic_df = pd.read_csv(f"{prefix}demography.csv", sep="\t")
        biometric_df = pd.read_csv(f"{prefix}biometric.csv", sep="\t")
        
        # Clean column names
        enrolment_df.columns = enrolment_df.columns.str.strip().str.lower()
        demographic_df.columns = demographic_df.columns.str.strip().str.lower()
        biometric_df.columns = biometric_df.columns.str.strip().str.lower()

        # Calculate Total Count for easier analysis later
        enrolment_df['total_count'] = (
            enrolment_df['age_0_5'] + 
            enrolment_df['age_5_17'] + 
            enrolment_df['age_18_greater']
        )
        
        print(f"✅ Datasets Loaded Successfully from '{prefix if prefix else 'root'}'")
        return enrolment_df, demographic_df, biometric_df

    except Exception as e:
        print(f"❌ Error loading datasets: {e}")
        # Return empty dataframes so the app doesn't crash
        return pd.DataFrame(), pd.DataFrame(), pd.DataFrame()
        
        
        print("✅ Datasets Loaded Successfully")
        return enrolment_df, demographic_df, biometric_df
    except Exception as e:
        print(f"❌ Error loading datasets: {e}")
        return pd.DataFrame(), pd.DataFrame(), pd.DataFrame()

enrolment_df, demographic_df, biometric_df = load_data()

# --- 2. Routes ---

@app.route("/")
def home():
    return "AadhaarPulse Backend is Running!"

# --- General Dashboard Data Endpoints ---

@app.route("/api/migration")
def migration():
    # Example logic: Group by Region/State and sum demographics
    # For now, we return top 5 states by demographic update volume
    if demographic_df.empty: return jsonify([])
    
    mig_data = demographic_df.groupby('state')['demo_age_17_'].sum().sort_values(ascending=False).head(5)
    result = [{"region": state, "count": int(count)} for state, count in mig_data.items()]
    return jsonify(result)

@app.route("/api/prediction")
def prediction():
    # Aggregate enrollment over time
    if enrolment_df.empty: return jsonify([])
    
    # Ensure date is datetime
    df = enrolment_df.copy()
    df['date'] = pd.to_datetime(df['date'], dayfirst=True, errors='coerce')
    df = df.sort_values('date')
    
    # Group by month for cleaner chart
    df['month'] = df['date'].dt.strftime('%b')
    pred_data = df.groupby('month')['total_count'].sum().reset_index()
    
    # Sort by month order manually if needed, for now just returning list
    result = pred_data.to_dict(orient='records') 
    # Rename keys for frontend: 'month' -> 'date', 'total_count' -> 'value'
    result = [{"date": row['month'], "value": int(row['total_count'])} for row in result]
    return jsonify(result)

@app.route("/api/anomalies")
def anomalies():
    # Simple logic: If bio updates > 1000 in a single record, flag it
    if biometric_df.empty: return jsonify([])
    
    high_updates = biometric_df[biometric_df['bio_age_17_'] > 1000]
    result = high_updates[['state', 'district', 'bio_age_17_']].head(5).to_dict(orient='records')
    return jsonify(result)

@app.route("/api/family-migration")
def family_migration():
    if demographic_df.empty: return jsonify([])
    # Mock trend using demographic data
    result = [{"month": "Jan", "families": 120}, {"month": "Feb", "families": 150}, {"month": "Mar", "families": 180}]
    return jsonify(result)

@app.route("/api/biometric-stress")
def biometric_stress():
    # Mock stress levels
    result = [{"time": "10:00", "level": 20}, {"time": "11:00", "level": 50}, {"time": "12:00", "level": 80}]
    return jsonify(result)


# --- NEW: State-Specific Deep Dive ---
@app.route('/api/state-analysis', methods=['GET'])
def state_analysis():
    state_name = request.args.get('state')
    
    if not state_name:
        return jsonify({"error": "State name required"}), 400

    try:
        # Filter Data
        # Using string contains for flexible matching (e.g. "Maharashtra" matches "maharashtra")
        state_enc = enrolment_df[enrolment_df['state'].str.contains(state_name, case=False, na=False)]
        state_bio = biometric_df[biometric_df['state'].str.contains(state_name, case=False, na=False)]
        
        total_enrollment = int(state_enc['total_count'].sum()) if not state_enc.empty else 0
        
        # Calculate anomalies (e.g., abnormally high biometric updates)
        high_bio_activity = state_bio[state_bio['bio_age_17_'] > 800]
        anomaly_count = len(high_bio_activity)

        # Migration Risk Logic (Mock logic based on volume)
        migration_risk = "HIGH" if total_enrollment > 5000 else "NORMAL"

        # Trend Data for the mini-chart
        trend_df = state_enc.groupby('date')['total_count'].sum().reset_index().head(10)
        trend_data = [{"date": str(row['date']), "count": int(row['total_count'])} for _, row in trend_df.iterrows()]

        summary = {
            "state": state_name,
            "total_enrollment": total_enrollment,
            "anomaly_count": anomaly_count,
            "migration_flag": migration_risk,
            "trend_data": trend_data
        }

        return jsonify(summary)

    except Exception as e:
        print(f"Error processing state data: {e}")
        return jsonify({"error": "Data processing failed"}), 500

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5000, debug=True)