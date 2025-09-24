import React from "react";
import { Star, Users, Bed, Bath, GripVertical, X } from "lucide-react";

const WishlistCard = ({
  item,
  index,
  onRemove,
  onDragStart,
  onDragOver,
  onDrop,
  isDragging,
}) => {
  // Safely resolve the home object
  const home =
    typeof item.homeId === "object" ? item.homeId : item.home || item; // fallback to item if no homeId

  // Format location as string
  const locationString = home.location
    ? `${home.location.address}, ${home.location.city}, ${home.location.district}, ${home.location.province}`
    : "Location not available";

  // Get main image or fallback
  const mainImage = home.images?.[0] || "/placeholder.png";

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, index)}
      onDragOver={(e) => onDragOver(e, index)}
      onDrop={(e) => onDrop(e, index)}
      className={`bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group cursor-move ${
        isDragging ? "opacity-50 scale-95" : ""
      }`}
    >
      <div className="flex">
        {/* Image Section */}
        <div className="relative flex-shrink-0">
          <img
            src={mainImage}
            alt={home.title || "Home Image"}
            className="w-48 h-full object-cover"
          />
          <div className="absolute top-2 left-2 bg-blue-700 text-white px-2 py-1 rounded-full text-xs font-medium">
            Priority #{item.priority}
          </div>
        </div>

        {/* Details Section */}
        <div className="flex-1 p-4 relative">
          {/* Remove & Drag Handle */}
          <div className="absolute top-2 right-2 flex items-center space-x-2">
            <GripVertical className="h-4 w-4 text-gray-400" />
            <button
              onClick={() => onRemove(home._id)}
              className="p-1 rounded-full hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors duration-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Property Info */}
          <div className="pr-16">
            <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
              {home.title}
            </h3>
            <p className="text-gray-600 text-sm mb-2">{locationString}</p>

            <div className="flex items-center space-x-4 mb-2 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <Users className="h-4 w-4" />
                <span>{home.guests || 0}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Bed className="h-4 w-4" />
                <span>{home.bedrooms || 0}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Bath className="h-4 w-4" />
                <span>{home.bathrooms || 0}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Star className="h-4 w-4 text-yellow-400 fill-current" />
                <span>{home.averageRating?.toFixed(1) || "0.0"}</span>
                <span className="text-gray-400">
                  ({home.reviewsCount || 0})
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex flex-wrap gap-1">
                {home.features?.slice(0, 3).map((feature, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full"
                  >
                    {feature}
                  </span>
                ))}
                {home.features?.length > 3 && (
                  <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                    +{home.features.length - 3}
                  </span>
                )}
              </div>

              <div className="text-right">
                <span className="text-lg font-bold text-gray-900">
                  ${home.price?.toLocaleString() || 0}
                </span>
                <span className="text-gray-600 text-sm">/night</span>
              </div>
            </div>
          </div>

          <div className="text-xs text-gray-400 mt-2">
            Added on {new Date(item.createdAt).toLocaleDateString()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WishlistCard;
