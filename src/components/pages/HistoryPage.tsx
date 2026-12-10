import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, User, DollarSign, ArrowRight, Trash2 } from 'lucide-react';
import { BaseCrudService } from '@/integrations';
import { ActivityHistory } from '@/entities';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

export default function HistoryPage() {
  const [activities, setActivities] = useState<ActivityHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filteredActivities, setFilteredActivities] = useState<ActivityHistory[]>([]);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadActivities();
  }, []);

  useEffect(() => {
    if (selectedType === 'all') {
      setFilteredActivities(activities);
    } else {
      setFilteredActivities(activities.filter(a => a.activityType === selectedType));
    }
  }, [selectedType, activities]);

  const loadActivities = async () => {
    try {
      setIsLoading(true);
      const result = await BaseCrudService.getAll<ActivityHistory>('activityhistory', {}, { limit: 100 });
      // Sort by timestamp descending (newest first)
      const sorted = (result.items || []).sort((a, b) => {
        const dateA = new Date(a.timestamp || 0).getTime();
        const dateB = new Date(b.timestamp || 0).getTime();
        return dateB - dateA;
      });
      setActivities(sorted);
    } catch (error) {
      console.error('Error loading activities:', error);
      setActivities([]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearAllHistory = async () => {
    try {
      setIsDeleting(true);
      // Delete all activities
      for (const activity of activities) {
        await BaseCrudService.delete('activityhistory', activity._id);
      }
      setActivities([]);
      setFilteredActivities([]);
    } catch (error) {
      console.error('Error clearing history:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const getActivityIcon = (type?: string) => {
    switch (type) {
      case 'Cost Added':
        return <DollarSign className="w-5 h-5 text-red-500" />;
      case 'Cost Deleted':
        return <Trash2 className="w-5 h-5 text-orange-500" />;
      case 'Balance Updated':
        return <ArrowRight className="w-5 h-5 text-blue-500" />;
      case 'Member Added':
        return <User className="w-5 h-5 text-green-500" />;
      case 'Entry Created':
        return <Calendar className="w-5 h-5 text-purple-500" />;
      case 'Transaction Deleted':
        return <Trash2 className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getActivityColor = (type?: string) => {
    switch (type) {
      case 'Cost Added':
        return 'bg-red-50 border-red-200';
      case 'Cost Deleted':
        return 'bg-orange-50 border-orange-200';
      case 'Balance Updated':
        return 'bg-blue-50 border-blue-200';
      case 'Member Added':
        return 'bg-green-50 border-green-200';
      case 'Entry Created':
        return 'bg-purple-50 border-purple-200';
      case 'Transaction Deleted':
        return 'bg-red-50 border-red-300';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const activityTypes = ['all', ...Array.from(new Set(activities.map(a => a.activityType).filter(Boolean)))];

  const formatDate = (dateString?: string | Date) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatTime = (dateString?: string | Date) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-IN', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className="min-h-screen w-full bg-blue-100 text-gray-800 font-paragraph flex flex-col">
      <Header />
      <main className="flex-1 w-full px-4 py-6 sm:px-6 sm:py-8 pb-24">
        <div className="w-full max-w-4xl mx-auto">
          {/* Page Title */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8 flex items-center justify-between"
          >
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2 font-heading">Activity History</h1>
              <p className="text-gray-600">Complete log of all activities and transactions</p>
            </div>
            {activities.length > 0 && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button
                    disabled={isDeleting}
                    className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="w-4 h-4" />
                    Clear All
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Clear All History?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete all {activities.length} activity records. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <div className="flex gap-3 justify-end">
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={clearAllHistory}
                      disabled={isDeleting}
                      className="bg-red-500 hover:bg-red-600"
                    >
                      {isDeleting ? 'Clearing...' : 'Clear All'}
                    </AlertDialogAction>
                  </div>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </motion.div>
          {/* Filter Buttons */}

          {/* Activities List */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <LoadingSpinner />
            </div>
          ) : filteredActivities.length > 0 ? (
            <div className="space-y-4">
              {filteredActivities.map((activity, index) => (
                <motion.div
                  key={activity._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  className={`rounded-lg border p-4 shadow-sm hover:shadow-md transition-all ${getActivityColor(activity.activityType)}`}
                >
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div className="flex-shrink-0 mt-1">
                      {getActivityIcon(activity.activityType)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div>
                          <h3 className="font-semibold text-gray-800 text-lg">
                            {activity.activityType || 'Activity'}
                          </h3>
                          <p className="text-gray-600 text-sm mt-1">
                            {activity.activityDescription}
                          </p>
                        </div>
                        {activity.amount !== undefined && activity.amount !== null && (
                          <div className="flex-shrink-0 text-right">
                            <p className="text-2xl font-bold text-gray-800">
                              ₹{activity.amount.toLocaleString()}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600 mt-3 pt-3 border-t border-gray-200">
                        {activity.memberName && (
                          <div className="flex items-center gap-1">
                            <User className="w-4 h-4" />
                            <span>{activity.memberName}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(activity.timestamp)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>{formatTime(activity.timestamp)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="text-center py-12"
            >
              <div className="bg-white rounded-lg p-8 border border-gray-200">
                <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-800 mb-2">No Activities Found</h3>
                <p className="text-gray-600">
                  {selectedType === 'all'
                    ? 'No activities recorded yet. Start by adding costs or members!'
                    : `No activities of type "${selectedType}" found.`}
                </p>
              </div>
            </motion.div>
          )}
          {/* Summary Stats */}
          {activities.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4"
            >

            </motion.div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
