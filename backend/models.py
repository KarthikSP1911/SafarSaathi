"""
Consolidated database models for CBC D-02 backend application.
Contains all database models and operations in one centralized location.
"""
import sqlite3
import threading
from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from config import Config
from utils import dict_factory, get_db_connection
import logging

logger = logging.getLogger(__name__)

# SQLAlchemy instance for Flask-SQLAlchemy models
db = SQLAlchemy()

# Thread locks for database operations
DB_LOCK = threading.Lock()
CARBON_DB_LOCK = threading.Lock()

# =======================
# Flask-SQLAlchemy Models
# =======================

class Message(db.Model):
    """Model for native chat messages."""
    __tablename__ = 'messages'
    
    id = db.Column(db.Integer, primary_key=True)
    sender_type = db.Column(db.String(20), nullable=False)  # 'native' or 'traveller'
    sender_name = db.Column(db.String(80), nullable=False)
    content = db.Column(db.Text, nullable=False)
    original_content = db.Column(db.Text, nullable=False)
    original_language = db.Column(db.String(20), nullable=False)
    translated_language = db.Column(db.String(20), nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

class Trip(db.Model):
    """Model for carbon footprint trips."""
    __tablename__ = 'trips'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.String(50), nullable=False)
    mode = db.Column(db.String(20), nullable=False)
    distance_km = db.Column(db.Float, nullable=False)
    nights = db.Column(db.Integer, default=0)
    meals_per_day = db.Column(db.Integer, default=0)
    days = db.Column(db.Integer, default=0)
    activities = db.Column(db.Integer, default=0)
    shopping_usd = db.Column(db.Float, default=0.0)
    transport_emission = db.Column(db.Float)
    accommodation_emission = db.Column(db.Float)
    food_emission = db.Column(db.Float)
    activity_emission = db.Column(db.Float)
    shopping_emission = db.Column(db.Float)
    total_emission = db.Column(db.Float)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "mode": self.mode,
            "distance_km": self.distance_km,
            "nights": self.nights,
            "meals_per_day": self.meals_per_day,
            "days": self.days,
            "activities": self.activities,
            "shopping_usd": self.shopping_usd,
            "emissions_breakdown": {
                "transport_emission": self.transport_emission,
                "accommodation_emission": self.accommodation_emission,
                "food_emission": self.food_emission,
                "activity_emission": self.activity_emission,
                "shopping_emission": self.shopping_emission,
                "total_emission": self.total_emission
            },
            "timestamp": self.timestamp.isoformat() if self.timestamp else None
        }

# =======================
# Database Initialization Functions
# =======================

def init_main_db():
    """Initialize the main application database."""
    try:
        with DB_LOCK:
            conn = get_db_connection(Config.DB_PATH)
            c = conn.cursor()
            
            # Users table
            c.execute('''CREATE TABLE IF NOT EXISTS users 
                        (id INTEGER PRIMARY KEY, 
                         username TEXT UNIQUE, 
                         role TEXT, 
                         points INTEGER, 
                         home_lat REAL, 
                         home_lon REAL)''')
            
            # Chat history table
            c.execute('''CREATE TABLE IF NOT EXISTS chat_history 
                        (id INTEGER PRIMARY KEY, 
                         sender TEXT, 
                         receiver TEXT, 
                         message TEXT)''')
            
            # Memories table
            c.execute('''CREATE TABLE IF NOT EXISTS memories 
                        (id INTEGER PRIMARY KEY, 
                         username TEXT, 
                         lat REAL, 
                         lon REAL, 
                         location_name TEXT)''')
            
            # Safety reports table
            c.execute('''CREATE TABLE IF NOT EXISTS safety_reports
                        (id INTEGER PRIMARY KEY AUTOINCREMENT, 
                         username TEXT, 
                         latitude REAL NOT NULL,
                         longitude REAL NOT NULL,
                         type TEXT NOT NULL,
                         description TEXT,
                         timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP)''')
            
            conn.commit()
            conn.close()
            logger.info(f"Main database initialized at {Config.DB_PATH}")
            
    except sqlite3.Error as e:
        logger.error(f"Main database initialization error: {e}")
        raise

def init_crowdsource_db():
    """Initialize the crowdsource safety database."""
    try:
        with DB_LOCK:
            conn = sqlite3.connect(Config.CROWDSOURCE_DB_PATH)
            cursor = conn.cursor()
            cursor.execute('''
            CREATE TABLE IF NOT EXISTS incidents (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                type TEXT NOT NULL,
                latitude REAL NOT NULL,
                longitude REAL NOT NULL,
                description TEXT,
                timestamp TEXT NOT NULL,
                username TEXT
            )
            ''')
            conn.commit()
            conn.close()
            logger.info(f"Crowdsource database initialized at {Config.CROWDSOURCE_DB_PATH}")
            
    except sqlite3.Error as e:
        logger.error(f"Crowdsource database initialization error: {e}")
        raise

def init_carbon_db():
    """Initialize the carbon footprint database."""
    try:
        with CARBON_DB_LOCK:
            conn = sqlite3.connect(Config.CARBON_DB_PATH)
            c = conn.cursor()
            c.execute('''
                CREATE TABLE IF NOT EXISTS carbon_trips (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id TEXT NOT NULL,
                    mode TEXT NOT NULL,
                    distance_km REAL NOT NULL,
                    nights INTEGER DEFAULT 0,
                    meals_per_day INTEGER DEFAULT 0,
                    days INTEGER DEFAULT 0,
                    activities INTEGER DEFAULT 0,
                    shopping_usd REAL DEFAULT 0,
                    transport_emission REAL,
                    accommodation_emission REAL,
                    food_emission REAL,
                    activity_emission REAL,
                    shopping_emission REAL,
                    total_emission REAL,
                    ai_summary TEXT,
                    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            conn.commit()
            conn.close()
            logger.info(f"Carbon database initialized at {Config.CARBON_DB_PATH}")
            
    except sqlite3.Error as e:
        logger.error(f"Carbon database initialization error: {e}")
        raise

def init_all_databases():
    """Initialize all databases."""
    init_main_db()
    init_crowdsource_db()
    init_carbon_db()

# =======================
# Database Operation Classes
# =======================

class UserOperations:
    """Database operations for users."""
    
    @staticmethod
    def create_user(username: str, role: str, firebase_uid: str = None):
        """Create a new user or return existing user ID."""
        with DB_LOCK:
            conn = get_db_connection(Config.DB_PATH)
            c = conn.cursor()
            
            try:
                c.execute("INSERT INTO users (username, role, points) VALUES (?, ?, 0)", 
                          (username, role))
                conn.commit()
                user_id = c.lastrowid
                logger.info(f"User created: {username}")
                return {"created": True, "user_id": user_id}
                
            except sqlite3.IntegrityError:
                c.execute("SELECT id FROM users WHERE username=?", (username,))
                user_id = c.fetchone()[0]
                logger.info(f"User already exists: {username}")
                return {"created": False, "user_id": user_id}
                
            finally:
                conn.close()
    
    @staticmethod
    def get_user(username: str):
        """Get user by username."""
        with DB_LOCK:
            conn = get_db_connection(Config.DB_PATH)
            c = conn.cursor()
            c.execute("SELECT id, username, role, points, home_lat, home_lon FROM users WHERE username=?", 
                     (username,))
            user = c.fetchone()
            conn.close()
            
            if user:
                return {
                    "id": user[0],
                    "username": user[1],
                    "role": user[2],
                    "points": user[3],
                    "home_lat": user[4],
                    "home_lon": user[5]
                }
            return None
    
    @staticmethod
    def update_home_location(username: str, home_lat: float, home_lon: float):
        """Update user's home location."""
        with DB_LOCK:
            conn = get_db_connection(Config.DB_PATH)
            c = conn.cursor()
            
            c.execute("SELECT id FROM users WHERE username=?", (username,))
            user = c.fetchone()
            
            if not user:
                # Create new user with home location
                c.execute("INSERT INTO users (username, role, points, home_lat, home_lon) VALUES (?, 'tourist', 0, ?, ?)",
                         (username, home_lat, home_lon))
            else:
                # Update existing user
                c.execute("UPDATE users SET home_lat=?, home_lon=? WHERE username=?",
                         (home_lat, home_lon, username))
            
            conn.commit()
            conn.close()
            logger.info(f"Home location updated for user: {username}")
    
    @staticmethod
    def update_points(username: str, points_to_add: int):
        """Add points to user account."""
        with DB_LOCK:
            conn = get_db_connection(Config.DB_PATH)
            c = conn.cursor()
            c.execute("UPDATE users SET points = points + ? WHERE username=?", 
                     (points_to_add, username))
            conn.commit()
            conn.close()
            logger.info(f"Added {points_to_add} points to user: {username}")

class SafetyOperations:
    """Database operations for safety incidents."""
    
    @staticmethod
    def get_all_incidents():
        """Get all safety incidents."""
        conn = sqlite3.connect(Config.CROWDSOURCE_DB_PATH)
        conn.row_factory = dict_factory
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM incidents ORDER BY timestamp DESC')
        incidents = cursor.fetchall()
        conn.close()
        return incidents
    
    @staticmethod
    def add_incident(incident_type: str, latitude: float, longitude: float, 
                    description: str = None, username: str = None):
        """Add a new safety incident."""
        conn = sqlite3.connect(Config.CROWDSOURCE_DB_PATH)
        cursor = conn.cursor()
        timestamp = datetime.now().isoformat()
        
        cursor.execute('''INSERT INTO incidents 
                         (type, latitude, longitude, description, timestamp, username) 
                         VALUES (?, ?, ?, ?, ?, ?)''',
                      (incident_type, latitude, longitude, description, timestamp, username))
        
        incident_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        logger.info(f"Safety incident added: {incident_type} at ({latitude}, {longitude})")
        return incident_id
    
    @staticmethod
    def get_recent_incidents(limit: int = 10):
        """Get recent safety incidents for context."""
        conn = sqlite3.connect(Config.CROWDSOURCE_DB_PATH)
        conn.row_factory = dict_factory
        cursor = conn.cursor()
        cursor.execute('SELECT type, latitude, longitude, description, timestamp FROM incidents ORDER BY timestamp DESC LIMIT ?', 
                      (limit,))
        incidents = cursor.fetchall()
        conn.close()
        return incidents

class CarbonOperations:
    """Database operations for carbon footprint tracking."""
    
    @staticmethod
    def save_trip(user_id: str, trip_data: dict, emissions: dict, ai_summary: str):
        """Save carbon footprint trip data."""
        with CARBON_DB_LOCK:
            conn = sqlite3.connect(Config.CARBON_DB_PATH)
            c = conn.cursor()
            c.execute('''
                INSERT INTO carbon_trips (
                    user_id, mode, distance_km, nights, meals_per_day, days, activities, shopping_usd,
                    transport_emission, accommodation_emission, food_emission, activity_emission, 
                    shopping_emission, total_emission, ai_summary
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                user_id, trip_data['mode'], trip_data['distance_km'], trip_data['nights'],
                trip_data['meals_per_day'], trip_data['days'], trip_data['activities'],
                trip_data['shopping_usd'], emissions["transport_emission"], 
                emissions["accommodation_emission"], emissions["food_emission"],
                emissions["activity_emission"], emissions["shopping_emission"], 
                emissions["total_emission"], ai_summary
            ))
            trip_id = c.lastrowid
            conn.commit()
            conn.close()
            return trip_id
    
    @staticmethod
    def get_user_trips(user_id: str):
        """Get all trips for a user."""
        with CARBON_DB_LOCK:
            conn = sqlite3.connect(Config.CARBON_DB_PATH)
            conn.row_factory = sqlite3.Row
            c = conn.cursor()
            c.execute("SELECT * FROM carbon_trips WHERE user_id = ? ORDER BY timestamp DESC", (user_id,))
            trips = c.fetchall()
            conn.close()
            return [dict(trip) for trip in trips]