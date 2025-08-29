import os
from flask import Flask, send_from_directory, send_file
from werkzeug.exceptions import NotFound

# Initialize Flask app
app = Flask(__name__, static_folder='out')

@app.route('/')
def index():
    """Serve the main index page"""
    return send_file(os.path.join('out', 'index.html'))

@app.route('/<path:path>')
def serve_static(path):
    """Serve static files from the out directory"""
    try:
        # First try to serve the file directly
        return send_from_directory('out', path)
    except NotFound:
        # If file not found, try to serve with .html extension
        try:
            if not path.endswith('.html') and not path.endswith('/'):
                return send_from_directory('out', f"{path}.html")
        except NotFound:
            pass
        
        # If still not found, try to serve the directory's index.html
        try:
            if path.endswith('/') or '.' not in path:
                index_path = os.path.join(path.rstrip('/'), 'index.html')
                return send_from_directory('out', index_path)
        except NotFound:
            pass
        
        # Finally, serve the main index.html for client-side routing
        return send_file(os.path.join('out', 'index.html'))

@app.route('/_next/<path:path>')
def serve_next_static(path):
    """Serve Next.js static assets"""
    return send_from_directory('out/_next', path)

if __name__ == '__main__':
    app.run(debug=True)
