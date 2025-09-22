import React, { useState } from 'react';
import { Calendar, MapPin, User, Phone, Mail, MessageSquare } from 'lucide-react';

const ActiveBookings = () => {
  const [bookings] = useState([
    {
      id: 1,
      propertyName: 'Sunset Villa',
      propertyLocation: 'Malibu, CA',
      guestName: 'Sarah Johnson',
      guestEmail: 'sarah.johnson@email.com',
      guestPhone: '+1 (555) 123-4567',
      checkIn: '2024-01-15',
      checkOut: '2024-01-18',
      nights: 3,
      guests: 4,
      totalAmount: 1350,
      status: 'Confirmed',
      bookingDate: '2024-01-10'
    },
    {
      id: 2,
      propertyName: 'Ocean View Apartment',
      propertyLocation: 'Santa Monica, CA',
      guestName: 'Michael Chen',
      guestEmail: 'michael.chen@email.com',
      guestPhone: '+1 (555) 987-6543',
      checkIn: '2024-01-20',
      checkOut: '2024-01-25',
      nights: 5,
      guests: 2,
      totalAmount: 1400,
      status: 'Confirmed',
      bookingDate: '2024-01-12'
    },
    {
      id: 3,
      propertyName: 'Mountain Cabin',
      propertyLocation: 'Big Bear, CA',
      guestName: 'Emily Rodriguez',
      guestEmail: 'emily.rodriguez@email.com',
      guestPhone: '+1 (555) 456-7890',
      checkIn: '2024-01-22',
      checkOut: '2024-01-26',
      nights: 4,
      guests: 6,
      totalAmount: 1280,
      status: 'Pending',
      bookingDate: '2024-01-14'
    }
  ]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-green-100 text-green-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Active Bookings</h1>
        <div className="text-sm text-gray-600">
          {bookings.length} active booking{bookings.length !== 1 ? 's' : ''}
        </div>
      </div>

      <div className="space-y-6">
        {bookings.map((booking) => (
          <div key={booking.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-1">{booking.propertyName}</h3>
                  <div className="flex items-center text-gray-600">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span className="text-sm">{booking.propertyLocation}</span>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(booking.status)}`}>
                  {booking.status}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Guest Information */}
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900 flex items-center">
                    <User className="w-4 h-4 mr-2" />
                    Guest Information
                  </h4>
                  <div className="space-y-2 text-sm">
                    <p className="text-gray-900 font-medium">{booking.guestName}</p>
                    <div className="flex items-center text-gray-600">
                      <Mail className="w-4 h-4 mr-2" />
                      {booking.guestEmail}
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Phone className="w-4 h-4 mr-2" />
                      {booking.guestPhone}
                    </div>
                  </div>
                </div>

                {/* Booking Details */}
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900 flex items-center">
                    <Calendar className="w-4 h-4 mr-2" />
                    Booking Details
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Check-in:</span>
                      <span className="text-gray-900 font-medium">{formatDate(booking.checkIn)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Check-out:</span>
                      <span className="text-gray-900 font-medium">{formatDate(booking.checkOut)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Nights:</span>
                      <span className="text-gray-900 font-medium">{booking.nights}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Guests:</span>
                      <span className="text-gray-900 font-medium">{booking.guests}</span>
                    </div>
                  </div>
                </div>

                {/* Payment & Actions */}
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900">Payment & Actions</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Amount:</span>
                      <span className="text-xl font-bold text-green-600">${booking.totalAmount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Booked on:</span>
                      <span className="text-gray-900">{formatDate(booking.bookingDate)}</span>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2 mt-4">
                    <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm flex items-center justify-center transition-colors">
                      <MessageSquare className="w-4 h-4 mr-1" />
                      Message
                    </button>
                    <button className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg text-sm transition-colors">
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {bookings.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-12 border border-gray-200 text-center">
          <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Active Bookings</h3>
          <p className="text-gray-500">You don't have any active bookings at the moment.</p>
        </div>
      )}
    </div>
  );
};

export default ActiveBookings;