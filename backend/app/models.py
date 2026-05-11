from . import db
from datetime import datetime

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    full_name = db.Column(db.String(100))
    password_hash = db.Column(db.String(200))
    role = db.Column(db.String(20), default='guest')  # guest, host, admin
    avatar = db.Column(db.String(500))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    properties = db.relationship('Property', backref='host', lazy=True)
    bookings = db.relationship('Booking', foreign_keys='Booking.guest_id', backref='guest', lazy=True)
    host_bookings = db.relationship('Booking', foreign_keys='Booking.host_id', backref='host_booking', lazy=True)
    reviews = db.relationship('Review', backref='reviewer', lazy=True)
    messages_sent = db.relationship('Message', foreign_keys='Message.sender_id', backref='sender', lazy=True)
    messages_received = db.relationship('Message', foreign_keys='Message.recipient_id', backref='recipient', lazy=True)

class Property(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    property_type = db.Column(db.String(50))  # apartment, house, villa
    price_per_night = db.Column(db.Float, nullable=False)
    cleaning_fee = db.Column(db.Float, default=0)
    service_fee_percent = db.Column(db.Float, default=12)
    
    city = db.Column(db.String(100))
    region = db.Column(db.String(100))
    country = db.Column(db.String(100), default='Tanzania')
    address = db.Column(db.String(300))
    latitude = db.Column(db.Float)
    longitude = db.Column(db.Float)
    
    images = db.Column(db.JSON)  # Array of URLs
    amenities = db.Column(db.JSON)  # Array of strings
    
    max_guests = db.Column(db.Integer)
    bedrooms = db.Column(db.Integer)
    bathrooms = db.Column(db.Integer)
    beds = db.Column(db.Integer)
    
    host_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    average_rating = db.Column(db.Float, default=0)
    review_count = db.Column(db.Integer, default=0)
    status = db.Column(db.String(20), default='active')  # active, pending, inactive
    is_featured = db.Column(db.Boolean, default=False)
    
    cancellation_policy = db.Column(db.String(20), default='moderate')
    house_rules = db.Column(db.Text)
    check_in_time = db.Column(db.String(20))
    check_out_time = db.Column(db.String(20))
    blocked_dates = db.Column(db.JSON)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Booking(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    property_id = db.Column(db.Integer, db.ForeignKey('property.id'))
    property_title = db.Column(db.String(200))
    property_image = db.Column(db.String(500))
    property_city = db.Column(db.String(100))
    
    guest_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    guest_name = db.Column(db.String(100))
    host_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    
    check_in = db.Column(db.DateTime)
    check_out = db.Column(db.DateTime)
    guests = db.Column(db.Integer)
    nights = db.Column(db.Integer)
    
    price_per_night = db.Column(db.Float)
    cleaning_fee = db.Column(db.Float)
    service_fee = db.Column(db.Float)
    total_price = db.Column(db.Float)
    
    status = db.Column(db.String(20), default='pending')  # pending, confirmed, cancelled, completed
    payment_status = db.Column(db.String(20), default='pending')  # pending, paid, refunded
    special_requests = db.Column(db.Text)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Review(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    property_id = db.Column(db.Integer, db.ForeignKey('property.id'))
    booking_id = db.Column(db.Integer, db.ForeignKey('booking.id'))
    reviewer_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    
    rating = db.Column(db.Integer)  # 1-5
    cleanliness = db.Column(db.Integer)
    accuracy = db.Column(db.Integer)
    communication = db.Column(db.Integer)
    location = db.Column(db.Integer)
    check_in = db.Column(db.Integer)
    value = db.Column(db.Integer)
    
    comment = db.Column(db.Text)
    response = db.Column(db.Text)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Message(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    booking_id = db.Column(db.Integer, db.ForeignKey('booking.id'))
    sender_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    recipient_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    content = db.Column(db.Text)
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Notification(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    title = db.Column(db.String(200))
    message = db.Column(db.Text)
    type = db.Column(db.String(20))  # booking, review, system, promotion
    is_read = db.Column(db.Boolean, default=False)
    link = db.Column(db.String(300))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Favorite(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    property_id = db.Column(db.Integer, db.ForeignKey('property.id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)