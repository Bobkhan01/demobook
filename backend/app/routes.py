from flask import Blueprint, request, jsonify, g
from flask_jwt_extended import jwt_required, get_jwt_identity
from . import db
from .models import User, Property, Booking, Review, Message, Notification, Favorite
from .auth import get_current_user
from datetime import datetime
import stripe
import os

stripe.api_key = os.getenv('STRIPE_SECRET_KEY', 'sk_test_...')  # Add to .env

api = Blueprint('api', __name__)

# ============ PROPERTY ROUTES ============
@api.route('/properties', methods=['GET'])
def get_properties():
    location = request.args.get('location')
    min_price = request.args.get('min_price', type=float)
    max_price = request.args.get('max_price', type=float)
    property_type = request.args.get('property_type')
    guests = request.args.get('guests', type=int)
    amenities = request.args.get('amenities')
    featured = request.args.get('featured', type=bool)
    
    query = Property.query.filter_by(status='active')
    
    if location:
        query = query.filter(
            db.or_(
                Property.city.ilike(f'%{location}%'),
                Property.region.ilike(f'%{location}%'),
                Property.country.ilike(f'%{location}%'),
                Property.address.ilike(f'%{location}%'),
                Property.title.ilike(f'%{location}%')
            )
        )
    
    if min_price:
        query = query.filter(Property.price_per_night >= min_price)
    if max_price:
        query = query.filter(Property.price_per_night <= max_price)
    if property_type:
        # Support comma-separated values
        types = [t.strip() for t in property_type.split(',')]
        query = query.filter(Property.property_type.in_(types))
    if guests:
        query = query.filter(Property.max_guests >= guests)
    if amenities:
        # Filter properties that have all specified amenities
        amenity_list = [a.strip() for a in amenities.split(',')]
        for amenity in amenity_list:
            query = query.filter(Property.amenities.contains([amenity]))
    if featured:
        query = query.filter_by(is_featured=True)
    
    properties = query.order_by(Property.created_at.desc()).limit(50).all()
    
    return jsonify([{
        'id': p.id,
        'title': p.title,
        'description': p.description,
        'property_type': p.property_type,
        'price_per_night': p.price_per_night,
        'cleaning_fee': p.cleaning_fee,
        'city': p.city,
        'region': p.region,
        'country': p.country,
        'images': p.images,
        'amenities': p.amenities,
        'max_guests': p.max_guests,
        'bedrooms': p.bedrooms,
        'bathrooms': p.bathrooms,
        'beds': p.beds,
        'host_id': p.host_id,
        'host_name': p.host.full_name if p.host else None,
        'average_rating': p.average_rating,
        'review_count': p.review_count,
        'is_featured': p.is_featured,
        'created_at': p.created_at.isoformat() if p.created_at else None
    } for p in properties])

@api.route('/properties/<int:property_id>', methods=['GET'])
def get_property(property_id):
    property = Property.query.get_or_404(property_id)
    return jsonify({
        'id': property.id,
        'title': property.title,
        'description': property.description,
        'property_type': property.property_type,
        'price_per_night': property.price_per_night,
        'cleaning_fee': property.cleaning_fee,
        'city': property.city,
        'region': property.region,
        'country': property.country,
        'latitude': property.latitude,
        'longitude': property.longitude,
        'images': property.images,
        'amenities': property.amenities,
        'max_guests': property.max_guests,
        'bedrooms': property.bedrooms,
        'bathrooms': property.bathrooms,
        'beds': property.beds,
        'host': {
            'id': property.host.id,
            'full_name': property.host.full_name,
            'avatar': property.host.avatar
        } if property.host else None,
        'average_rating': property.average_rating,
        'review_count': property.review_count,
        'house_rules': property.house_rules,
        'check_in_time': property.check_in_time,
        'check_out_time': property.check_out_time
    })

@api.route('/properties', methods=['POST'])
@jwt_required()
def create_property():
    user = get_current_user()
    data = request.get_json()
    
    property = Property(
        title=data['title'],
        description=data.get('description'),
        property_type=data.get('property_type'),
        price_per_night=data['price_per_night'],
        cleaning_fee=data.get('cleaning_fee', 0),
        city=data['city'],
        region=data.get('region'),
        country=data.get('country', 'Tanzania'),
        address=data.get('address'),
        latitude=data.get('latitude'),
        longitude=data.get('longitude'),
        images=data.get('images', []),
        amenities=data.get('amenities', []),
        max_guests=data.get('max_guests', 4),
        bedrooms=data.get('bedrooms', 1),
        bathrooms=data.get('bathrooms', 1),
        beds=data.get('beds', 1),
        host_id=user.id,
        cancellation_policy=data.get('cancellation_policy', 'moderate'),
        house_rules=data.get('house_rules'),
        check_in_time=data.get('check_in_time'),
        check_out_time=data.get('check_out_time')
    )
    
    db.session.add(property)
    db.session.commit()
    
    return jsonify({'message': 'Property created', 'id': property.id}), 201

# ============ BOOKING ROUTES ============
@api.route('/bookings', methods=['POST'])
@jwt_required()
def create_booking():
    user = get_current_user()
    data = request.get_json()
    
    property = Property.query.get_or_404(data['property_id'])
    
    check_in = datetime.fromisoformat(data['check_in'])
    check_out = datetime.fromisoformat(data['check_out'])
    nights = (check_out - check_in).days
    
    cleaning_fee = property.cleaning_fee or 0
    service_fee = int(property.price_per_night * nights * (property.service_fee_percent or 12) / 100)
    total_price = property.price_per_night * nights + cleaning_fee + service_fee
    
    booking = Booking(
        property_id=property.id,
        property_title=property.title,
        property_image=property.images[0] if property.images else None,
        property_city=property.city,
        guest_id=user.id,
        guest_name=user.full_name,
        host_id=property.host_id,
        check_in=check_in,
        check_out=check_out,
        guests=data.get('guests', 1),
        nights=nights,
        price_per_night=property.price_per_night,
        cleaning_fee=cleaning_fee,
        service_fee=service_fee,
        total_price=total_price,
        special_requests=data.get('special_requests')
    )
    
    db.session.add(booking)
    db.session.commit()
    
    return jsonify({'id': booking.id, 'total_price': total_price}), 201

@api.route('/my/bookings', methods=['GET'])
@jwt_required()
def get_my_bookings():
    user = get_current_user()
    bookings = Booking.query.filter_by(guest_id=user.id).order_by(Booking.created_at.desc()).all()
    
    return jsonify([{
        'id': b.id,
        'property_id': b.property_id,
        'property_title': b.property_title,
        'property_image': b.property_image,
        'property_city': b.property_city,
        'host_id': b.host_id,
        'check_in': b.check_in.isoformat() if b.check_in else None,
        'check_out': b.check_out.isoformat() if b.check_out else None,
        'guests': b.guests,
        'nights': b.nights,
        'price_per_night': b.price_per_night,
        'cleaning_fee': b.cleaning_fee,
        'service_fee': b.service_fee,
        'total_price': b.total_price,
        'status': b.status,
        'payment_status': b.payment_status,
        'special_requests': b.special_requests,
        'created_at': b.created_at.isoformat()
    } for b in bookings])

@api.route('/bookings/<int:booking_id>', methods=['GET'])
@jwt_required()
def get_booking(booking_id):
    user = get_current_user()
    booking = Booking.query.get_or_404(booking_id)
    
    # Only allow guest or host to view
    if booking.guest_id != user.id and booking.host_id != user.id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    return jsonify({
        'id': booking.id,
        'property_id': booking.property_id,
        'property_title': booking.property_title,
        'property_image': booking.property_image,
        'property_city': booking.property_city,
        'host_id': booking.host_id,
        'check_in': booking.check_in.isoformat() if booking.check_in else None,
        'check_out': booking.check_out.isoformat() if booking.check_out else None,
        'guests': booking.guests,
        'nights': booking.nights,
        'price_per_night': booking.price_per_night,
        'cleaning_fee': booking.cleaning_fee,
        'service_fee': booking.service_fee,
        'total_price': booking.total_price,
        'status': booking.status,
        'payment_status': booking.payment_status,
        'special_requests': booking.special_requests,
        'created_at': booking.created_at.isoformat()
    })

@api.route('/host/bookings', methods=['GET'])
@jwt_required()
def get_host_bookings():
    user = get_current_user()
    bookings = Booking.query.filter_by(host_id=user.id).order_by(Booking.created_at.desc()).all()
    
    return jsonify([{
        'id': b.id,
        'property_id': b.property_id,
        'property_title': b.property_title,
        'guest_name': b.guest_name,
        'check_in': b.check_in.isoformat(),
        'check_out': b.check_out.isoformat(),
        'guests': b.guests,
        'total_price': b.total_price,
        'status': b.status
    } for b in bookings])

@api.route('/bookings/<int:booking_id>/status', methods=['PUT'])
@jwt_required()
def update_booking_status(booking_id):
    user = get_current_user()
    booking = Booking.query.get_or_404(booking_id)
    
    if booking.host_id != user.id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    data = request.get_json()
    booking.status = data.get('status')
    
    db.session.commit()
    return jsonify({'message': 'Status updated'})

# ============ PAYMENT ROUTES ============
@api.route('/payments/create-intent', methods=['POST'])
@jwt_required()
def create_payment_intent():
    user = get_current_user()
    data = request.get_json()
    
    booking_id = data.get('booking_id')
    booking = Booking.query.get_or_404(booking_id)
    
    # Ensure user owns the booking
    if booking.guest_id != user.id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    try:
        intent = stripe.PaymentIntent.create(
            amount=int(booking.total_price * 100),  # Convert to cents
            currency='usd',
            metadata={'booking_id': booking_id}
        )
        
        return jsonify({
            'client_secret': intent.client_secret,
            'payment_intent_id': intent.id
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@api.route('/payments/confirm', methods=['POST'])
@jwt_required()
def confirm_payment():
    user = get_current_user()
    data = request.get_json()
    
    payment_intent_id = data.get('payment_intent_id')
    booking_id = data.get('booking_id')
    
    booking = Booking.query.get_or_404(booking_id)
    
    # Ensure user owns the booking
    if booking.guest_id != user.id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    try:
        # Retrieve the payment intent
        intent = stripe.PaymentIntent.retrieve(payment_intent_id)
        
        if intent.status == 'succeeded':
            booking.payment_status = 'paid'
            booking.status = 'confirmed'
            db.session.commit()
            
            # Create notification for host
            notification = Notification(
                user_id=booking.host_id,
                title='New Booking Confirmed',
                message=f'Your property {booking.property_title} has been booked!',
                type='booking'
            )
            db.session.add(notification)
            db.session.commit()
            
            return jsonify({'message': 'Payment confirmed', 'booking': booking.id})
        else:
            return jsonify({'error': 'Payment not completed'}), 400
            
    except Exception as e:
        return jsonify({'error': str(e)}), 400

# ============ REVIEW ROUTES ============
@api.route('/properties/<int:property_id>/reviews', methods=['POST'])
@jwt_required()
def create_review(property_id):
    user = get_current_user()
    data = request.get_json()
    
    review = Review(
        property_id=property_id,
        reviewer_id=user.id,
        booking_id=data.get('booking_id'),
        rating=data['rating'],
        cleanliness=data.get('cleanliness'),
        accuracy=data.get('accuracy'),
        communication=data.get('communication'),
        location=data.get('location'),
        check_in=data.get('check_in'),
        value=data.get('value'),
        comment=data.get('comment')
    )
    
    db.session.add(review)
    
    # Update property rating
    property = Property.query.get(property_id)
    reviews = Review.query.filter_by(property_id=property_id).all()
    avg = sum(r.rating for r in reviews) / len(reviews) if reviews else 0
    property.average_rating = avg
    property.review_count = len(reviews)
    
    db.session.commit()
    
    return jsonify({'message': 'Review created'}), 201

@api.route('/properties/<int:property_id>/reviews', methods=['GET'])
def get_property_reviews(property_id):
    reviews = Review.query.filter_by(property_id=property_id).order_by(Review.created_at.desc()).limit(20).all()
    
    return jsonify([{
        'id': r.id,
        'reviewer': r.reviewer.full_name if r.reviewer else 'Anonymous',
        'rating': r.rating,
        'comment': r.comment,
        'created_at': r.created_at.isoformat(),
        'response': r.response
    } for r in reviews])

# ============ MESSAGE ROUTES ============
@api.route('/messages', methods=['POST'])
@jwt_required()
def send_message():
    user = get_current_user()
    data = request.get_json()
    
    message = Message(
        booking_id=data.get('booking_id'),
        sender_id=user.id,
        recipient_id=data['recipient_id'],
        content=data['content']
    )
    
    db.session.add(message)
    db.session.commit()
    
    return jsonify({'id': message.id, 'created_at': message.created_at.isoformat()})

@api.route('/my/messages', methods=['GET'])
@jwt_required()
def get_my_messages():
    user = get_current_user()
    messages = Message.query.filter_by(recipient_id=user.id, is_read=False).order_by(Message.created_at.desc()).all()
    
    return jsonify([{
        'id': m.id,
        'booking_id': m.booking_id,
        'sender': m.sender.full_name if m.sender else 'Unknown',
        'content': m.content,
        'created_at': m.created_at.isoformat()
    } for m in messages])

# ============ FAVORITE ROUTES ============
@api.route('/favorites', methods=['POST'])
@jwt_required()
def add_favorite():
    user = get_current_user()
    data = request.get_json()
    
    existing = Favorite.query.filter_by(user_id=user.id, property_id=data['property_id']).first()
    if existing:
        return jsonify({'message': 'Already favorited'})
    
    favorite = Favorite(user_id=user.id, property_id=data['property_id'])
    db.session.add(favorite)
    db.session.commit()
    
    return jsonify({'message': 'Added to favorites'})

@api.route('/favorites/<int:property_id>', methods=['DELETE'])
@jwt_required()
def remove_favorite(property_id):
    user = get_current_user()
    favorite = Favorite.query.filter_by(user_id=user.id, property_id=property_id).first()
    
    if favorite:
        db.session.delete(favorite)
        db.session.commit()
    
    return jsonify({'message': 'Removed from favorites'})

@api.route('/my/favorites', methods=['GET'])
@jwt_required()
def get_my_favorites():
    user = get_current_user()
    favorites = Favorite.query.filter_by(user_id=user.id).all()
    
    return jsonify([{
        'property_id': f.property_id
    } for f in favorites])

# ============ ADMIN ROUTES ============
@api.route('/admin/properties', methods=['GET'])
@jwt_required()
def admin_get_properties():
    user = get_current_user()
    if user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    
    properties = Property.query.order_by(Property.created_at.desc()).all()
    return jsonify([{
        'id': p.id, 'title': p.title, 'city': p.city, 'country': p.country,
        'price_per_night': p.price_per_night, 'status': p.status
    } for p in properties])

@api.route('/admin/properties/<int:property_id>', methods=['PUT'])
@jwt_required()
def admin_update_property(property_id):
    user = get_current_user()
    if user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    
    property = Property.query.get_or_404(property_id)
    data = request.get_json()
    property.status = data.get('status', property.status)
    db.session.commit()
    return jsonify({'message': 'Updated'})

@api.route('/admin/properties/<int:property_id>', methods=['DELETE'])
@jwt_required()
def admin_delete_property(property_id):
    user = get_current_user()
    if user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    
    property = Property.query.get_or_404(property_id)
    db.session.delete(property)
    db.session.commit()
    return jsonify({'message': 'Deleted'})

@api.route('/admin/users', methods=['GET'])
@jwt_required()
def admin_get_users():
    user = get_current_user()
    if user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    
    users = User.query.order_by(User.created_at.desc()).all()
    return jsonify([{
        'id': u.id, 'full_name': u.full_name, 'email': u.email,
        'role': u.role, 'created_at': u.created_at.isoformat()
    } for u in users])

@api.route('/admin/bookings', methods=['GET'])
@jwt_required()
def admin_get_bookings():
    user = get_current_user()
    if user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    
    bookings = Booking.query.order_by(Booking.created_at.desc()).all()
    return jsonify([{
        'id': b.id, 'guest_name': b.guest_name, 'property_title': b.property_title,
        'check_in': b.check_in.isoformat() if b.check_in else None,
        'check_out': b.check_out.isoformat() if b.check_out else None,
        'total_price': b.total_price, 'status': b.status
    } for b in bookings])

@api.route('/admin/messages', methods=['GET'])
@jwt_required()
def admin_get_messages():
    user = get_current_user()
    if user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    
    messages = Message.query.order_by(Message.created_at.desc()).limit(100).all()
    return jsonify([{
        'id': m.id, 'content': m.content, 'is_read': m.is_read,
        'created_at': m.created_at.isoformat()
    } for m in messages])

@api.route('/admin/reviews', methods=['GET'])
@jwt_required()
def admin_get_reviews():
    user = get_current_user()
    if user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    
    reviews = Review.query.order_by(Review.created_at.desc()).limit(100).all()
    return jsonify([{
        'id': r.id, 'rating': r.rating, 'comment': r.comment,
        'created_at': r.created_at.isoformat()
    } for r in reviews])

# ============ NOTIFICATION ROUTES ============
@api.route('/notifications', methods=['GET'])
@jwt_required()
def get_notifications():
    user = get_current_user()
    notifications = Notification.query.filter_by(user_id=user.id).order_by(Notification.created_at.desc()).limit(50).all()
    return jsonify([{
        'id': n.id,
        'title': n.title,
        'message': n.message,
        'type': n.type,
        'is_read': n.is_read,
        'link': n.link,
        'created_at': n.created_at.isoformat()
    } for n in notifications])

@api.route('/notifications/<int:notification_id>/read', methods=['PUT'])
@jwt_required()
def mark_notification_read(notification_id):
    user = get_current_user()
    notification = Notification.query.filter_by(id=notification_id, user_id=user.id).first_or_404()
    notification.is_read = True
    db.session.commit()
    return jsonify({'message': 'Marked as read'})

@api.route('/notifications/mark-all-read', methods=['PUT'])
@jwt_required()
def mark_all_notifications_read():
    user = get_current_user()
    Notification.query.filter_by(user_id=user.id, is_read=False).update({'is_read': True})
    db.session.commit()
    return jsonify({'message': 'All marked as read'})