import React, { useEffect, useState } from "react";
import { MapPin, Star, Eye, Edit, Trash2, Plus, Archive } from "lucide-react";
import { useHomeStore } from "../../stores/useHomeStore";
import EditHomeModal from "./EditHomeModal";

const AllHomes = () => {
  const { homes, fetchAllHomes, toggleAvailable, deleteHome, loading } =
    useHomeStore();
  const [selectedHome, setSelectedHome] = useState(null);
  const [viewMode, setViewMode] = useState(false);

  // Fetch homes on mount
  useEffect(() => {
    fetchAllHomes();
  }, []);

  if (loading) return <div className="p-8 text-gray-700">Loading homes...</div>;

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this home?")) {
      try {
        await deleteHome(id);
        alert("Home deleted successfully!");
      } catch (err) {
        alert("Failed to delete home: " + err.message);
      }
    }
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">All Properties</h1>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors">
          <Plus className="w-4 h-4 mr-2" />
          Add Property
        </button>
      </div>

      {/* Property grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {homes.map((property) => (
          <div
            key={property._id}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
          >
            {/* Image + status */}
            <div className="relative">
              <img
                src={
                  property.images?.[0] || "https://via.placeholder.com/400x300"
                }
                alt={property.title}
                className="w-full h-48 object-cover"
              />
              <div className="absolute top-3 right-3">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    property.status === "active"
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {property.status === "active" ? "Active" : "Hidden"}
                </span>
              </div>
            </div>

            {/* Card body */}
            <div className="p-6">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold text-gray-900">
                  {property.title}
                </h3>
                <span className="text-xl font-bold text-blue-600">
                  ${property.price}/night
                </span>
              </div>

              <div className="flex items-center text-gray-600 mb-2">
                <MapPin className="w-4 h-4 mr-1" />
                <span className="text-sm">
                  {property.location?.city}, {property.location?.district}
                </span>
              </div>

              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-gray-600">
                  {property.bedrooms} bed • {property.bathrooms} bath
                </span>
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  <span className="text-sm font-medium ml-1">
                    {property.averageRating}
                  </span>
                  <span className="text-sm text-gray-500 ml-1">
                    ({property.reviewsCount})
                  </span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex space-x-2">
                <button
                  onClick={() => {
                    setSelectedHome(property);
                    setViewMode(true);
                  }}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg text-sm flex items-center justify-center transition-colors"
                >
                  <Eye className="w-4 h-4 mr-1" />
                  View
                </button>
                <button
                  onClick={() => {
                    setSelectedHome(property);
                    setViewMode(false);
                  }}
                  className="flex-1 bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-2 rounded-lg text-sm flex items-center justify-center transition-colors"
                >
                  <Edit className="w-4 h-4 mr-1" />
                  Edit
                </button>
                <button
                  onClick={() =>
                    toggleAvailable(property._id, property.ownerId)
                  }
                  className={`flex-1 px-3 py-2 rounded-lg text-sm flex items-center justify-center transition-colors ${
                    property.status === "active"
                      ? "bg-yellow-100 hover:bg-yellow-200 text-yellow-700"
                      : "bg-green-100 hover:bg-green-200 text-green-700"
                  }`}
                >
                  <Archive className="w-4 h-4 mr-1" />
                  {property.status === "active" ? "Archive" : "Unarchive"}
                </button>

                <button
                  onClick={() => handleDelete(property._id)}
                  className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-2 rounded-lg text-sm flex items-center justify-center transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / View modal */}
      <EditHomeModal
        home={selectedHome}
        isOpen={!!selectedHome}
        onClose={() => setSelectedHome(null)}
        readOnly={viewMode}
      />
    </div>
  );
};

export default AllHomes;
