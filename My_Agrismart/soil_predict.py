import sys
import os
import json

# Fix for Windows: Use virtual environment Python if available
# This ensures numpy and tensorflow modules are found
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
VENV_PYTHON = os.path.join(SCRIPT_DIR, '.venv', 'Scripts', 'python.exe')

# Check if we need to use venv Python by checking if numpy is importable
try:
    import numpy
except ImportError:
    # Numpy not available, need to use venv Python
    if os.path.exists(VENV_PYTHON):
        import subprocess
        result = subprocess.run(
            [VENV_PYTHON, __file__] + sys.argv[1:],
            capture_output=True,
            text=True
        )
        print(result.stdout, end='')
        if result.stderr:
            print(result.stderr, file=sys.stderr, end='')
        sys.exit(result.returncode)
    else:
        print("Error: numpy not found and virtual environment Python not found!", file=sys.stderr)
        sys.exit(1)

# Now import numpy and tensorflow (available in venv)
import numpy as np

# Suppress TensorFlow logging before importing TensorFlow
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing import image

# Resolve the model directory relative to this script's location
PROJECT_ROOT = SCRIPT_DIR  # soil_predict.py is in My_Agrismart root

MODEL_DIR = os.path.join(PROJECT_ROOT, 'soil_model')
BEST_MODEL = os.path.join(MODEL_DIR, 'soil_classifier_best.h5')
DEFAULT_MODEL = os.path.join(MODEL_DIR, 'soil_classifier.h5')
CLASSES_PATH = os.path.join(MODEL_DIR, 'soil_classes.npy')
RECOMMEND_PATH = os.path.join(MODEL_DIR, 'recommendation_map.npy')

# Debug: Print paths to help diagnose issues
print(f"Script directory: {SCRIPT_DIR}", file=sys.stderr)
print(f"Model directory: {MODEL_DIR}", file=sys.stderr)
print(f"Best model exists: {os.path.exists(BEST_MODEL)}", file=sys.stderr)
print(f"Default model exists: {os.path.exists(DEFAULT_MODEL)}", file=sys.stderr)


def load_model_safe(path):
    try:
        return load_model(path)
    except Exception as exc:
        print(f'Warning: failed to load model {path}: {exc}', file=sys.stderr)
        return None


def predict_soil(image_path):
    try:
        model = None
        if os.path.exists(BEST_MODEL):
            model = load_model_safe(BEST_MODEL)
        if model is None and os.path.exists(DEFAULT_MODEL):
            model = load_model_safe(DEFAULT_MODEL)
        if model is None:
            return json.dumps({'success': False, 'message': 'No valid model file found.'})

        soil_classes = np.load(CLASSES_PATH, allow_pickle=True)
        recommendation_map = np.load(RECOMMEND_PATH, allow_pickle=True).item()

        img = image.load_img(image_path, target_size=(128, 128))
        img_array = image.img_to_array(img)
        img_array = np.expand_dims(img_array, axis=0)

        preds = model.predict(img_array, verbose=0)[0]
        top_index = int(np.argmax(preds))
        confidence = float(preds[top_index]) * 100
        soil_type_raw = soil_classes[top_index]
        soil_type_formatted = soil_type_raw.replace('_', ' ').title()
        recommendations = recommendation_map.get(soil_type_raw, [])

        return json.dumps({
            'success': True,
            'soil_type': soil_type_formatted,
            'confidence': round(confidence, 2),
            'recommendations': recommendations,
            'confidence_level': 'high' if confidence >= 80.0 else 'medium' if confidence >= 60.0 else 'low'
        })
    except Exception as e:
        return json.dumps({'success': False, 'message': str(e)})


if __name__ == '__main__':
    if len(sys.argv) != 2:
        print(json.dumps({'success': False, 'message': 'Usage: python soil_predict.py <image_path>'}))
        sys.exit(1)
    image_path = sys.argv[1]
    print(predict_soil(image_path))
