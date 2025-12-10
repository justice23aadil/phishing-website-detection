import flask
from flask import Flask, request, render_template, jsonify
import pickle
from nltk.tokenize import RegexpTokenizer
from nltk.stem.snowball import SnowballStemmer

app = Flask(__name__)

# Load models and tokenizer
# Assuming these files are in the same directory
try:
    model = pickle.load(open('phishing.pkl', 'rb'))
    vectorizer = pickle.load(open('vectorizer.pkl', 'rb'))
    print("Models loaded successfully.")
except Exception as e:
    print(f"Error loading models: {e}")
    # Create dummy model/vectorizer for testing if files are missing/corrupted
    # This ensures the app doesn't crash immediately on start, but will fail on predict
    model = None
    vectorizer = None

tokenizer = RegexpTokenizer(r'[A-Za-z]+')
stemmer = SnowballStemmer('english')

def preprocess_text(text):
    text_tokenized = tokenizer.tokenize(text)
    text_stemmed = [stemmer.stem(word) for word in text_tokenized]
    return ' '.join(text_stemmed)

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    if not model or not vectorizer:
        return jsonify({'error': 'Model not loaded correctly.'}), 500

    url = request.form.get('url')
    if not url:
        return jsonify({'error': 'No URL provided.'}), 400

    try:
        # Preprocess with extraction details
        tokens = tokenizer.tokenize(url)
        stems = [stemmer.stem(word) for word in tokens]
        processed_url = ' '.join(stems)
        
        # Transform
        transformed_url = vectorizer.transform([processed_url])
        
        # Predict
        prediction = model.predict(transformed_url)
        # Try to get probability if available
        try:
            proba = model.predict_proba(transformed_url)
            confidence = float(max(proba[0])) * 100
        except:
            confidence = 0.0

        result = prediction[0] # 'good' or 'bad'
        
        return jsonify({
            'result': result, 
            'url': url,
            'tokens': tokens,
            'stems': stems,
            'confidence': confidence
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True)
