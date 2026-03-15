import sqlite3
from flask import Flask, render_template, request, jsonify, session, redirect

app = Flask(__name__)
app.secret_key = 'super_secret_premium_key'

# Hardcoded admin credentials
ADMIN_USERNAME = 'admin'
ADMIN_PASSWORD = 'password123'

def get_db_connection():
    conn = sqlite3.connect('database.db')
    conn.row_factory = sqlite3.Row
    return conn

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form['username']
        password = request.form['password']
        if username == ADMIN_USERNAME and password == ADMIN_PASSWORD:
            session['admin_logged_in'] = True
            return redirect('/admin')
        else:
            return render_template('login.html', error="Invalid Credentials")
    return render_template('login.html')

@app.route('/logout')
def logout():
    session.pop('admin_logged_in', None)
    return redirect('/')

@app.route('/admin')
def admin():
    if not session.get('admin_logged_in'):
        return redirect('/login')
    return render_template('admin.html')

# API Routes
@app.route('/api/plots', methods=['GET'])
def get_plots():
    conn = get_db_connection()
    plots = conn.execute('SELECT * FROM plots').fetchall()
    conn.close()
    return jsonify([dict(ix) for ix in plots])

@app.route('/api/plots/<int:plot_id>', methods=['PUT'])
def update_plot(plot_id):
    if not session.get('admin_logged_in'):
        return jsonify({'error': 'Unauthorized'}), 401
    
    data = request.json
    status = data.get('status')
    price = data.get('price')
    size = data.get('size')
    hide_details = data.get('hide_details', 0)
    
    if not status or not price or not size:
        return jsonify({'error': 'Missing data'}), 400
        
    conn = get_db_connection()
    conn.execute('UPDATE plots SET status = ?, price = ?, size = ?, hide_details = ? WHERE id = ?',
                 (status, price, size, hide_details, plot_id))
    conn.commit()
    conn.close()
    
    return jsonify({'success': True})

@app.route('/api/plots/<int:plot_id>', methods=['DELETE'])
def delete_plot(plot_id):
    if not session.get('admin_logged_in'):
        return jsonify({'error': 'Unauthorized'}), 401
        
    conn = get_db_connection()
    conn.execute('DELETE FROM plots WHERE id = ?', (plot_id,))
    conn.commit()
    conn.close()
    
    return jsonify({'success': True})

@app.route('/api/plots', methods=['POST'])
def add_plot():
    if not session.get('admin_logged_in'):
        return jsonify({'error': 'Unauthorized'}), 401
    
    data = request.json
    number = data.get('number')
    status = data.get('status', 'Available')
    price = data.get('price', '')
    size = data.get('size', '')
    description = data.get('description', 'Premium residential plot.')
    hide_details = data.get('hide_details', 0)
    
    if not number:
        return jsonify({'error': 'Missing plot number'}), 400
        
    try:
        conn = get_db_connection()
        conn.execute('INSERT INTO plots (number, size, status, price, description, hide_details) VALUES (?, ?, ?, ?, ?, ?)',
                     (number, size, status, price, description, hide_details))
        conn.commit()
        conn.close()
        return jsonify({'success': True})
    except sqlite3.IntegrityError:
        return jsonify({'error': 'Plot number already exists'}), 400

if __name__ == '__main__':
    app.run(debug=True)
