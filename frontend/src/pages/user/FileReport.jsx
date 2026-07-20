import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useNotification } from '../../context/NotificationContext';
import { MapPin, Upload, Compass, Loader2 } from 'lucide-react';

const FileReport = () => {
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('medium');
  const [address, setAddress] = useState('');
  const [coordinates, setCoordinates] = useState([72.8777, 19.0760]); // [lng, lat] (Mumbai default)
  const [imageFiles, setImageFiles] = useState([]);
  const [detecting, setDetecting] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 3) {
      showNotification('You can upload a maximum of 3 images', 'warning');
      return;
    }
    setImageFiles(files);
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      showNotification('Geolocation is not supported by your browser', 'error');
      return;
    }

    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { longitude, latitude } = position.coords;
        setCoordinates([longitude, latitude]);
        showNotification('GPS Coordinates verified successfully!', 'success');
        setDetecting(false);
      },
      (error) => {
        showNotification('Failed to retrieve location. Please input coordinates manually.', 'warning');
        setDetecting(false);
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (description.length < 10) {
      showNotification('Please provide a more detailed description (min 10 characters)', 'warning');
      return;
    }

    if (!address) {
      showNotification('Please enter a location description or address', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('description', description);
      formData.append('severity', severity);
      
      // Structure location matching Mongoose expectations
      const locationData = {
        coordinates,
        address
      };
      formData.append('location', JSON.stringify(locationData));

      // Append files
      imageFiles.forEach((file) => {
        formData.append('images', file);
      });

      await api.post('/rescues', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      showNotification('Rescue report submitted successfully! NGO has been alerted.', 'success');
      navigate('/dashboard');
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to submit report';
      showNotification(errMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-xl p-8 border border-dark-100 animate-slide-in">
        <div className="border-b border-dark-100 pb-5 mb-6">
          <h2 className="text-2xl font-extrabold text-dark-900">Report Stray in Distress</h2>
          <p className="text-sm text-dark-500 mt-1">
            Fill out this form to notify local NGO networks. Provide accurate locations for swift dispatch.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-dark-700">Describe the Situation *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide details: animal species, type of injuries, condition, behavioral state..."
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-dark-300 focus:ring-2 focus:ring-primary-500 focus:outline-none text-sm transition"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Severity */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-dark-700">Severity Level *</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-dark-300 focus:ring-2 focus:ring-primary-500 focus:outline-none text-sm bg-white"
              >
                <option value="low">Low (Stray sighting, abandonment, minor scratch)</option>
                <option value="medium">Medium (Sick, malnourished, limp)</option>
                <option value="critical">Critical (Bleeding, hit-and-run, unconscious) 🚨</option>
              </select>
            </div>

            {/* Images */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-dark-700">Upload Photos (Max 3)</label>
              <div className="relative">
                <input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                  id="image-files"
                />
                <label
                  htmlFor="image-files"
                  className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-dashed border-dark-300 rounded-xl cursor-pointer hover:bg-dark-50 text-dark-600 transition text-sm font-semibold"
                >
                  <Upload className="w-5 h-5 text-dark-400" />
                  <span>
                    {imageFiles.length > 0 ? `${imageFiles.length} file(s) selected` : 'Select Images'}
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Location Area */}
          <div className="border-t border-dark-100 pt-6 space-y-4">
            <h3 className="text-sm font-bold text-dark-900 flex items-center gap-1">
              <MapPin className="w-4 h-4 text-red-500" />
              <span>Location Coordinates</span>
            </h3>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={detecting}
                className="flex items-center justify-center gap-2 px-4 py-2 border border-dark-300 rounded-lg text-sm font-semibold text-dark-700 hover:bg-dark-50 transition active:scale-95 disabled:opacity-50"
              >
                {detecting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Compass className="w-4 h-4 text-primary-600" />
                )}
                <span>Detect Location GPS</span>
              </button>

              <div className="flex-1 flex gap-2 text-xs font-semibold text-dark-500 items-center justify-end">
                <span>Coordinates: [{coordinates[0].toFixed(4)}, {coordinates[1].toFixed(4)}]</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-dark-700">Physical Address / Landmarks *</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="E.g., Near Apollo Pharmacy, Eastern Express Highway Lane 4..."
                className="w-full px-4 py-3 rounded-xl border border-dark-300 focus:ring-2 focus:ring-primary-500 focus:outline-none text-sm transition"
                required
              />
            </div>
          </div>

          {/* Submit */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center justify-center gap-2 w-full py-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold transition shadow-lg shadow-red-500/10 active:scale-95 disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Submitting Report...
                </>
              ) : (
                'File Emergency Report'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FileReport;
