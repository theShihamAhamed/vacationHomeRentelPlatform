import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Star, MapPin, Bed, Bath, Square } from "lucide-react";
import { useBookingStore } from "../../stores/useBookingStore";
import { useReviewStore } from "../../stores/useReviewStore";

function StarRating({ rating, onRatingChange, interactive = false }) {
  const [hoverRating, setHoverRating] = useState(0);

  return (
    <div className="flex items-center space-x-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type={interactive ? "button" : undefined}
          className={`${
            interactive ? "cursor-pointer hover:scale-110" : "cursor-default"
          } transition-all duration-200`}
          onClick={interactive ? () => onRatingChange?.(star) : undefined}
          onMouseEnter={interactive ? () => setHoverRating(star) : undefined}
          onMouseLeave={interactive ? () => setHoverRating(0) : undefined}
          disabled={!interactive}
        >
          <Star
            className={`w-5 h-5 ${
              star <= (hoverRating || rating)
                ? "text-yellow-400 fill-current"
                : "text-gray-300"
            } transition-colors duration-200`}
          />
        </button>
      ))}
    </div>
  );
}

export default function Review() {
  const { bookingId } = useParams();
  const { getBookingById } = useBookingStore();
  const { addReview: addReviewStore } = useReviewStore();

  const [booking, setBooking] = useState(null);
  const [home, setHome] = useState(null);
  const [newReview, setNewReview] = useState({
    rating: 0,
    comment: "",
    images: null,
  });
  const [previewImages, setPreviewImages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBooking() {
      try {
        const bookingData = await getBookingById(bookingId);
        if (!bookingData) throw new Error("Booking not found");
        setBooking(bookingData);
        setHome(bookingData.homeId);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchBooking();
  }, [bookingId, getBookingById]);

  if (loading) return <p className="text-center py-20">Loading...</p>;
  if (!booking || !home)
    return <p className="text-center py-20">Booking or Home not found</p>;

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setNewReview({ ...newReview, images: files });

    // Create image previews
    const previews = files.map((file) => URL.createObjectURL(file));
    setPreviewImages(previews);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!newReview.comment.trim() || newReview.rating === 0) return;

    const formData = new FormData();
    formData.append(
      "data",
      JSON.stringify({ rating: newReview.rating, comment: newReview.comment })
    );

    if (newReview.images) {
      newReview.images.forEach((file) => formData.append("images", file));
    }

    await addReviewStore(bookingId, formData);
    setNewReview({ rating: 0, comment: "", images: null });
    setPreviewImages([]);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Home Details */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
          <div className="grid md:grid-cols-2 gap-0">
            <div className="relative h-64 md:h-full min-h-[300px]">
              <img
                src={home.images?.[0]}
                alt={home.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 right-4 bg-white px-3 py-1 rounded-full font-semibold text-blue-600">
                LKR {home.price}
              </div>
            </div>

            <div className="p-6 md:p-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {home.title}
              </h1>
              <div className="flex items-center text-gray-600 mb-4">
                <MapPin className="w-4 h-4 mr-1" />
                <span>
                  {home.location?.city}, {home.location?.district}
                </span>
              </div>

              <div className="flex items-center space-x-6 mb-6">
                <div className="flex items-center space-x-1">
                  <Bed className="w-5 h-5 text-gray-500" />
                  <span className="text-gray-700">{home.bedrooms} beds</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Bath className="w-5 h-5 text-gray-500" />
                  <span className="text-gray-700">{home.bathrooms} baths</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Square className="w-5 h-5 text-gray-500" />
                  <span className="text-gray-700">
                    {home.floorArea || "N/A"} sq ft
                  </span>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  Features
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {home.features?.map((f, i) => (
                    <span key={i} className="text-gray-700 text-sm">
                      • {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Review Form */}
        <div className="max-w-md mx-auto bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Write a Review
          </h2>
          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rating
              </label>
              <StarRating
                rating={newReview.rating}
                onRatingChange={(rating) =>
                  setNewReview({ ...newReview, rating })
                }
                interactive={true}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Review
              </label>
              <textarea
                value={newReview.comment}
                onChange={(e) =>
                  setNewReview({ ...newReview, comment: e.target.value })
                }
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors resize-none"
                placeholder="Share your experience..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload Images
              </label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageChange}
                className="w-full"
              />
              {previewImages.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {previewImages.map((src, idx) => (
                    <img
                      key={idx}
                      src={src}
                      alt={`preview-${idx}`}
                      className="w-20 h-20 object-cover rounded-lg border"
                    />
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Submit Review
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
