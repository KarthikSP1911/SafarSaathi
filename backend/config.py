"""
Shared configuration module for CBC D-02 backend application.
Centralizes all environment variables, API keys, and configuration settings.
"""
import os
import logging
from dotenv import load_dotenv
from typing import Optional

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class Config:
    """Central configuration class for all application settings."""
    
    # Flask Configuration
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')
    DEBUG = os.getenv('DEBUG', 'False').lower() == 'true'
    
    # Database Configuration
    DB_PATH = os.path.join(os.path.dirname(__file__), 'database.db')
    CROWDSOURCE_DB_PATH = os.path.join(os.path.dirname(__file__), 'crowdsource.db')
    CARBON_DB_PATH = os.path.join(os.path.dirname(__file__), 'carbon_footprint.db')
    SQLALCHEMY_DATABASE_URI = 'sqlite:///nativechat.db'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # API Keys - Core Services
    GROQ_API_KEY = os.getenv("GROQ_API_KEY")
    GEOAPIFY_API_KEY = os.getenv("GEOAPIFY_API_KEY")
    MAPQUEST_API_KEY = os.getenv("MAPQUEST_API_KEY")
    
    # API Keys - Travel Services
    AMADEUS_CLIENT_ID = os.getenv("AMADEUS_CLIENT_ID")
    AMADEUS_CLIENT_SECRET = os.getenv("AMADEUS_CLIENT_SECRET")
    AVIATION_STACK_API_KEY = os.getenv("AVIATION_STACK_API_KEY")
    SERPAPI_API_KEY = os.getenv("SERPAPI_API_KEY")
    
    # API Keys - Location and Weather
    RADAR_PUBLISHABLE_KEY = os.getenv("RADAR_PUBLISHABLE_KEY")
    RADAR_LIVE_KEY = os.getenv("RADAR_LIVE_KEY")
    WEATHER_API_KEY = os.getenv("WEATHER_API_KEY")
    EXCHANGE_RATE_API_KEY = os.getenv("EXCHANGE_RATE_API_KEY")
    
    # API Keys - AI and Translation
    SARVAM_API_KEY = os.getenv("SARVAM_API_KEY")
    SARVAM_API_URL = 'https://api.sarvam.ai/translate'
    
    # API Keys - Storage and Media
    PINATA_JWT = os.getenv("PINATA_JWT")
    
    # Constants
    SEARCH_RADIUS = 500  # Radius in meters for crowd density search
    ACTIVITY_WINDOW = 30  # Time window in minutes for active users
    
    # Carbon Footprint Constants
    CARBON_EMISSION_FACTORS = {
        "flight": 0.158,
        "car": 0.120,
        "train": 0.041
    }
    
    # Airport Coordinates for Carbon Footprint Calculations
    AIRPORT_COORDINATES = {
        "JFK": (40.6413, -73.7781), "LAX": (33.9416, -118.4085), "LHR": (51.4700, -0.4543),
        "CDG": (49.0097, 2.5479), "DEL": (28.5562, 77.1000), "BOM": (19.0896, 72.8656),
        "SFO": (37.6213, -122.3790), "DXB": (25.2532, 55.3657), "AMS": (52.3105, 4.7683),
        "SIN": (1.3644, 103.9915)
    }
    
    @classmethod
    def validate_api_keys(cls) -> list:
        """Validate essential API keys and return list of missing keys."""
        essential_keys = {
            "GROQ_API_KEY": cls.GROQ_API_KEY,
            "GEOAPIFY_API_KEY": cls.GEOAPIFY_API_KEY,
        }
        
        missing_keys = [name for name, key in essential_keys.items() if not key]
        
        if missing_keys:
            logger.error(f"Missing essential environment variables: {', '.join(missing_keys)}")
        else:
            logger.info("All essential API keys are configured")
            
        return missing_keys
    
    @classmethod
    def get_api_key(cls, key_name: str) -> Optional[str]:
        """Safely get an API key with logging."""
        key = getattr(cls, key_name, None)
        if not key:
            logger.warning(f"API key {key_name} is not configured")
        return key