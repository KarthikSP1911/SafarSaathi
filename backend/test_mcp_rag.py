"""
Test script for the MCP and RAG implementation.
This script tests the basic functionality of the enhanced vector search and RAG services.
"""

import os
import sys
import json
from pprint import pprint

# Add the parent directory to the path so we can import the modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

try:
    # Import the vector search implementation
    from backend.src.services.vector_search import vector_search
    print("Enhanced vector search loaded successfully")
    
    # Test destination query
    print("\n=== Testing Destination Query ===")
    destinations = vector_search.query_destinations("I want to visit a place with beaches and good food")
    print(f"Top destinations: {destinations}")
    
    # Test travel context
    print("\n=== Testing Travel Context ===")
    context = vector_search.get_travel_context("Tell me about hotels in Paris with good reviews")
    print("Travel context keys:", list(context.keys()))
    if "matched_destination" in context:
        print(f"Matched destination: {context['matched_destination']}")
    
    # Test hotel reviews (mock implementation)
    print("\n=== Testing Hotel Reviews ===")
    hotel_reviews = vector_search.get_hotel_reviews("Grand Hotel", "Paris, France")
    print(f"Status: {hotel_reviews.get('status')}")
    print(f"Review count: {hotel_reviews.get('review_count')}")
    if hotel_reviews.get("reviews"):
        print("Sample hotel review:", hotel_reviews.get("reviews")[0].get("title"))
        
    # Test hotel reviews for a hotel that might not be in mock DB initially
    print("\n=== Testing Hotel Reviews (Eiffel View Hotel) ===")
    eiffel_hotel_reviews = vector_search.get_hotel_reviews("Eiffel View Hotel", "Paris, France")
    print(f"Status: {eiffel_hotel_reviews.get('status')}")
    print(f"Review count: {eiffel_hotel_reviews.get('review_count')}")
    if eiffel_hotel_reviews.get("reviews"):
        print("Sample Eiffel View review:", eiffel_hotel_reviews.get("reviews")[0].get("title"))
    
    # Test destination reviews (mock implementation)
    print("\n=== Testing Destination Reviews ===")
    destination_reviews = vector_search.get_destination_reviews("Paris, France")
    print(f"Status: {destination_reviews.get('status')}")
    print(f"Review count: {destination_reviews.get('review_count')}")
    if destination_reviews.get("reviews"):
        print("Sample destination review:", destination_reviews.get("reviews")[0].get("title"))

    print("\n=== Testing Destination Reviews (Rome) ===")
    rome_destination_reviews = vector_search.get_destination_reviews("Rome, Italy")
    print(f"Status: {rome_destination_reviews.get('status')}")
    print(f"Review count: {rome_destination_reviews.get('review_count')}")
    if rome_destination_reviews.get("reviews"):
        print("Sample Rome review:", rome_destination_reviews.get("reviews")[0].get("title"))
    
    # Test review search (mock implementation)
    print("\n=== Testing Review Search (Hotel context) ===")
    relevant_hotel_reviews = vector_search.search_reviews_by_query("friendly staff", hotel_name="Grand Hotel", location="Paris, France")
    print(f"Found {len(relevant_hotel_reviews)} relevant reviews for 'friendly staff' at Grand Hotel, Paris")
    if relevant_hotel_reviews:
        pprint(relevant_hotel_reviews[0])

    print("\n=== Testing Review Search (Destination context) ===")
    relevant_dest_reviews = vector_search.search_reviews_by_query("amazing food", location="Paris, France")
    print(f"Found {len(relevant_dest_reviews)} relevant reviews for 'amazing food' in Paris")
    if relevant_dest_reviews:
        pprint(relevant_dest_reviews[0])

    print("\n=== Testing Travel Context with Review Query ===")
    review_query_context = vector_search.get_travel_context("What do people say about Eiffel View Hotel in Paris?", "Paris, France")
    print("Travel context for review query (Eiffel View Hotel):")
    pprint(review_query_context)
    if review_query_context.get("reviews"):
        print(f"Found {len(review_query_context['reviews'])} reviews in context.")

    print("\nAll tests completed successfully!")
    
except ImportError as e:
    print(f"Error importing modules: {e}")
    print("Make sure you have installed all required dependencies.")
    sys.exit(1)
except Exception as e:
    print(f"Error during testing: {e}")
    sys.exit(1)
