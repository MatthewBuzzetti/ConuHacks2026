# flask_server.py
from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_socketio import SocketIO, emit
import time
import threading

app = Flask(__name__)
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Current proximity value (0-100)
current_proximity = 100

# Track connected phones
connected_clients = 0

# Track collected coins
total_collected_coins = 0

@socketio.on('connect')
def handle_connect():
    global connected_clients
    connected_clients += 1
    print(f'📱 Phone connected! Total clients: {connected_clients}')
    
    # Send current proximity immediately on connect
    emit('treasure', {
        'proximity': current_proximity,
        'message': get_message_for_proximity(current_proximity)
    })

@socketio.on('disconnect')
def handle_disconnect():
    global connected_clients
    connected_clients -= 1
    print(f'📱 Phone disconnected. Total clients: {connected_clients}')

@app.route('/update-proximity/<int:value>', methods=['POST'])
def update_proximity(value):
    global current_proximity
    current_proximity = max(0, min(100, value))
    
    message = get_message_for_proximity(current_proximity)
    
    socketio.emit('treasure', {
        'proximity': current_proximity,
        'message': message
    })
    
    print(f'📍 Proximity updated to: {current_proximity} - "{message}"')
    
    return jsonify({
        'success': True, 
        'proximity': current_proximity,
        'message': message
    })

@app.route('/proximity', methods=['GET'])
def get_proximity():
    return jsonify({
        'proximity': current_proximity,
        'message': get_message_for_proximity(current_proximity)
    })

@app.route('/reset-hunt', methods=['POST'])
def reset_hunt():
    global current_proximity
    current_proximity = 100
    
    socketio.emit('treasure', {
        'proximity': current_proximity,
        'message': 'Starting new treasure hunt!'
    })
    
    print('🔄 Treasure hunt reset to 100')
    
    return jsonify({'success': True, 'proximity': current_proximity})

@app.route('/decrease-proximity/<int:amount>', methods=['POST'])
def decrease_proximity(amount):
    global current_proximity
    current_proximity = max(0, current_proximity - amount)
    
    message = get_message_for_proximity(current_proximity)
    
    socketio.emit('treasure', {
        'proximity': current_proximity,
        'message': message
    })
    
    print(f'📉 Decreased by {amount}. New proximity: {current_proximity}')
    
    return jsonify({'success': True, 'proximity': current_proximity})

@app.route('/increase-proximity/<int:amount>', methods=['POST'])
def increase_proximity(amount):
    global current_proximity
    current_proximity = min(100, current_proximity + amount)
    
    message = get_message_for_proximity(current_proximity)
    
    socketio.emit('treasure', {
        'proximity': current_proximity,
        'message': message
    })
    
    print(f'📈 Increased by {amount}. New proximity: {current_proximity}')
    
    return jsonify({'success': True, 'proximity': current_proximity})

@app.route('/collect-coins/<int:amount>', methods=['POST'])
def collect_coins(amount):
    """
    Receive coins from treasure hunt and add to checking account
    """
    global total_collected_coins
    total_collected_coins += amount
    
    print(f'💰 Collecting {amount} coins! Total collected: {total_collected_coins}')
    
    # Broadcast to all connected clients (including web banking app)
    socketio.emit('treasure_collected', {
        'amount': amount,
        'total': total_collected_coins,
        'message': f'Added {amount} gold to checking account!'
    })
    
    return jsonify({
        'success': True,
        'amount': amount,
        'total_collected': total_collected_coins
    })

@app.route('/get-collected-total', methods=['GET'])
def get_collected_total():
    """
    Get total coins collected from treasure hunts
    """
    return jsonify({
        'total': total_collected_coins
    })

def get_message_for_proximity(proximity):
    if proximity == 0:
        return "Treasure found!"
    elif proximity < 10:
        return "Treasure is right here, Captain!"
    elif proximity < 20:
        return "You're burning up!"
    elif proximity < 50:
        return "Getting warmer..."
    elif proximity < 80:
        return "You're cold, Captain"
    else:
        return "The treasure is far away"

def keyboard_control():
    try:
        from pynput import keyboard
        
        def on_press(key):
            global current_proximity
            
            try:
                if key == keyboard.Key.down:
                    current_proximity = max(0, current_proximity - 10)
                    socketio.emit('treasure', {
                        'proximity': current_proximity,
                        'message': get_message_for_proximity(current_proximity)
                    })
                    print(f'⬇️  Decreased to: {current_proximity}')
                    
                elif key == keyboard.Key.up:
                    current_proximity = min(100, current_proximity + 10)
                    socketio.emit('treasure', {
                        'proximity': current_proximity,
                        'message': get_message_for_proximity(current_proximity)
                    })
                    print(f'⬆️  Increased to: {current_proximity}')
                    
                elif key == keyboard.Key.space:
                    current_proximity = 100
                    socketio.emit('treasure', {
                        'proximity': current_proximity,
                        'message': 'Starting new hunt!'
                    })
                    print(f'🔄 Reset to: {current_proximity}')
                    
            except AttributeError:
                pass
        
        listener = keyboard.Listener(on_press=on_press)
        listener.start()
        print("⌨️  Keyboard controls enabled:")
        print("   ⬇️  Down Arrow = Get Closer")
        print("   ⬆️  Up Arrow = Get Farther")
        print("   SPACE = Reset hunt")
        
    except ImportError:
        print("⚠️  pynput not installed. Run: pip install pynput")

@app.route('/')
def home():
    return jsonify({
        'status': 'online',
        'service': 'Treasure Hunt Backend',
        'connected_clients': connected_clients,
        'current_proximity': current_proximity,
        'total_collected_coins': total_collected_coins,
    })

if __name__ == '__main__':
    print('=' * 60)
    print('🏴‍☠️  TREASURE HUNT BACKEND SERVER')
    print('=' * 60)
    print(f'🚀 Server starting on port 5000')
    print(f'📱 Phone should connect to: http://YOUR_NGROK_URL')
    print()
    print('💰 Coin Collection Enabled!')
    print()
    
    # Enable keyboard control (optional)
    # threading.Thread(target=keyboard_control, daemon=True).start()
    
    print('✅ Server ready!')
    print('=' * 60)
    print()
    
    socketio.run(app, host='0.0.0.0', port=5000, debug=True, allow_unsafe_werkzeug=True)