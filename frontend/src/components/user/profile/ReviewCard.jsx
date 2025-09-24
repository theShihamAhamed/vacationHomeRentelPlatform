import React, { useState, useEffect } from "react";
import {
  Star,
  Edit3,
  MapPin,
  Image as ImageIcon,
  MessageSquare,
} from "lucide-react";
import { useReviewStore } from "../../../stores/useReviewStore";

const ReviewCard = ({ review }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedComment, setEditedComment] = useState(review.comment);
  const [editedRating, setEditedRating] = useState(review.rating);
  const [canEdit, setCanEdit] = useState(false);

  const { updateReview } = useReviewStore();

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const renderStars = (rating, interactive = false, onRatingChange) => (
    <div className="flex space-x-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => interactive && onRatingChange && onRatingChange(star)}
          className={`${
            interactive ? "hover:scale-110 cursor-pointer" : "cursor-default"
          } transition-transform`}
          disabled={!interactive}
        >
          <Star
            size={16}
            className={
              star <= rating ? "text-amber-400 fill-current" : "text-gray-300"
            }
          />
        </button>
      ))}
    </div>
  );

  const handleSave = async () => {
    await updateReview(review._id, {
      rating: editedRating,
      comment: editedComment,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedComment(review.comment);
    setEditedRating(review.rating);
    setIsEditing(false);
  };

  const property = review.booking?.homeId;

  // ✅ Check if review is editable (12 hours)
  useEffect(() => {
    const createdTime = new Date(review.createdAt).getTime();
    const now = Date.now();
    const twelveHours = 12 * 60 * 60 * 1000;
    setCanEdit(now - createdTime <= twelveHours);
  }, [review.createdAt]);

  // Disable editing if time expires while user is editing
  useEffect(() => {
    if (isEditing && !canEdit) {
      setIsEditing(false);
    }
  }, [canEdit, isEditing]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Review Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {property?.title || "Unknown Property"}
            </h3>
            {property?.location && (
              <div className="flex items-center text-gray-600 mb-2">
                <MapPin size={16} className="mr-1" />
                <span className="text-sm">
                  {property.location.city}, {property.location.district}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {isEditing
                  ? renderStars(editedRating, true, setEditedRating)
                  : renderStars(review.rating)}
                <span className="text-sm text-gray-600">
                  {formatDate(review.createdAt)}
                </span>
              </div>
              {!isEditing && canEdit && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center space-x-1 px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                >
                  <Edit3 size={14} />
                  <span>Edit</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Review Content */}
      <div className="p-6">
        {isEditing ? (
          <div className="space-y-4">
            <textarea
              value={editedComment}
              onChange={(e) => setEditedComment(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
              rows={4}
            />
            <div className="flex space-x-3">
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                disabled={!canEdit}
              >
                Save Changes
              </button>
              <button
                onClick={handleCancel}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-gray-700">{review.comment}</p>

            {review.images?.length > 0 && (
              <div className="flex items-center space-x-3">
                <ImageIcon size={16} className="text-gray-400" />
                <div className="flex space-x-2">
                  {review.images.map((image, idx) => (
                    <img
                      key={idx}
                      src={image}
                      alt={`Review ${idx}`}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Host Response */}
      {review.ownerReply?.text && !isEditing && (
        <div className="bg-gray-50 border-t border-gray-200 p-6">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
              <MessageSquare size={16} className="text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900 mb-1">
                Host Response
              </p>
              <p className="text-sm text-gray-700">{review.ownerReply.text}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewCard;
