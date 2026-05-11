import random
from sqlalchemy import text
from . import db
from .models import User, Property, Booking, Review
from datetime import datetime, timedelta

TANZANIA_DESTINATIONS = [
    {'city': 'Zanzibar', 'region': 'Zanzibar', 'neighborhoods': ['Stone Town', 'Nungwi', 'Kendwa', 'Paje']},
    {'city': 'Dar es Salaam', 'region': 'Dar es Salaam', 'neighborhoods': ['Masaki', 'Oysterbay', 'Msasani', 'Msimbazi']},
    {'city': 'Arusha', 'region': 'Arusha', 'neighborhoods': ['Njiro', 'Kili Industrial', 'Sable Street']},
    {'city': 'Moshi', 'region': 'Kilimanjaro', 'neighborhoods': ['Mbuyuni', 'Kariakoo', 'Shantinagar']},
    {'city': 'Dodoma', 'region': 'Dodoma', 'neighborhoods': ['Chamwino', 'Mtumba', 'Kizota']},
    {'city': 'Mbeya', 'region': 'Mbeya', 'neighborhoods': ['Mlowo', 'Isyesye', 'Ilemi']},
]

HOST_NAMES = [
    'Amina Hassan', 'Juma Mohamed', 'Fatuma Ali', 'Salim Jumanne', 
    'Maryam Abdallah', 'Hassan Mwinyi', 'Zawadi Mwakio', 'Omary Said',
    'Rehema Kisiwa', 'Abdullah Mtamba', 'Mariam Kimweli', 'Salim Mkamba'
]

PROPERTY_TYPES = ['Apartment', 'House', 'Villa', 'Cottage', 'Loft']
AMENITIES_LIST = ['WiFi', 'Kitchen', 'Free parking', 'Pool', 'Air conditioning', 'TV', 'Gym', 'Washer', 'Dryer']

# Curated room and property images that match the Tanzanian destination vibe
PROPERTY_IMAGES = {
    'Zanzibar': [
        'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1494526585095-c41746248156?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1582719478254-d9f50d186cc7?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&h=800&fit=crop'
    ],
    'Dar es Salaam': [
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&h=800&fit=crop'
    ],
    'Arusha': [
        'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1494526585095-c41746248156?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1588006992240-278096d5dd24?w=1200&h=800&fit=crop'
    ],
    'Moshi': [
        'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&h=800&fit=crop'
    ],
    'Dodoma': [
        'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1494526585095-c41746248156?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1200&h=800&fit=crop'
    ],
    'Mbeya': [
        'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&h=800&fit=crop',
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&h=800&fit=crop'
    ],
}

def get_property_images(city):
    return random.sample(PROPERTY_IMAGES.get(city, PROPERTY_IMAGES['Dar es Salaam']), k=3)

def seed_database():
    db.create_all()
    
    # Clear existing data
    db.session.execute(text('DELETE FROM message'))
    db.session.execute(text('DELETE FROM review'))
    db.session.execute(text('DELETE FROM booking'))
    db.session.execute(text('DELETE FROM favorite'))
    db.session.execute(text('DELETE FROM property'))
    db.session.execute(text('DELETE FROM user'))
    db.session.commit()
    
    # Create users
    users = []
    for i in range(15):
        user = User(
            email=f'user{i}@example.com',
            full_name=random.choice(HOST_NAMES),
            password_hash='hashed_pw',
            role='guest' if i < 10 else ('host' if i < 14 else 'admin')
        )
        users.append(user)
        db.session.add(user)
    
    # Create hosts with additional properties
    hosts = users[10:]
    properties = []
    
    for i, host in enumerate(hosts):
        for j in range(3):
            dest = random.choice(TANZANIA_DESTINATIONS)
            neighborhood = random.choice(dest['neighborhoods'])
            
            prop = Property(
                title=f"Beautiful {random.choice(PROPERTY_TYPES)} in {neighborhood}",
                description=f"Experience the best of {dest['city']} in this stunning property. Perfect for families and groups.",
                property_type=random.choice(PROPERTY_TYPES).lower(),
                price_per_night=random.randint(80, 350),
                cleaning_fee=random.randint(30, 80),
                city=dest['city'],
                region=dest['region'],
                country='Tanzania',
                address=f"{random.randint(1, 500)} {neighborhood} Road",
                latitude=-6.7 + random.random() * 2,
                longitude=39.1 + random.random() * 2,
                images=get_property_images(dest['city']),
                amenities=random.sample(AMENITIES_LIST, k=random.randint(4, 8)),
                max_guests=random.randint(2, 8),
                bedrooms=random.randint(1, 4),
                bathrooms=random.randint(1, 3),
                beds=random.randint(1, 5),
                host_id=host.id,
                average_rating=round(random.uniform(3.5, 5.0), 1),
                review_count=random.randint(5, 85),
                is_featured=random.choice([True, False]) if j == 0 else False,
                status='active'
            )
            properties.append(prop)
            db.session.add(prop)
    
    db.session.commit()
    
    # Create reviews
    for prop in properties:
        for _ in range(random.randint(2, 5)):
            user = random.choice(users[:10])
            review = Review(
                property_id=prop.id,
                reviewer_id=user.id,
                rating=random.randint(3, 5),
                comment=f"Great place! Location was perfect and the host was very responsive.",
                cleanliness=random.randint(4, 5),
                accuracy=random.randint(4, 5),
                communication=random.randint(4, 5),
                location=random.randint(4, 5),
                check_in=random.randint(4, 5),
                value=random.randint(4, 5)
            )
            db.session.add(review)
    
    db.session.commit()
    print("Database seeded successfully!")

if __name__ == '__main__':
    from app import create_app
    app = create_app()
    with app.app_context():
        seed_database()