import React from 'react';

const StatusBadge = ({ status }) => {
  const getColors = (stat) => {
    switch (stat.toLowerCase()) {
      // Rescue Statuses
      case 'reported':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'assigned':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'in-progress':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'rescued':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'rejected':
      case 'cancelled':
      case 'deceased':
        return 'bg-red-50 text-red-700 border-red-200';

      // Adoption Statuses
      case 'submitted':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'under-review':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'home-visit-scheduled':
        return 'bg-pink-50 text-pink-700 border-pink-200';
      case 'approved':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';

      // Animal Statuses
      case 'under-treatment':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'ready-for-adoption':
        return 'bg-teal-50 text-teal-700 border-teal-200';
      case 'adopted':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'fostered':
        return 'bg-orange-50 text-orange-700 border-orange-200';

      default:
        return 'bg-dark-50 text-dark-700 border-dark-200';
    }
  };

  const formatText = (stat) => {
    return stat.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getColors(status)}`}>
      {formatText(status)}
    </span>
  );
};

export default StatusBadge;
