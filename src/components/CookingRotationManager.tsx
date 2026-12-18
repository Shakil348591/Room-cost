import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GripVertical, Plus, X, Save, Power } from 'lucide-react';
import { useAppStore, Member } from '@/store/appStore';

export default function CookingRotationManager() {
  const { members, cookingRotation, saveCookingRotation, loadCookingRotation, toggleCookingRotationActive } = useAppStore();
  const [rotationOrder, setRotationOrder] = useState<string[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isTogglingActive, setIsTogglingActive] = useState(false);

  useEffect(() => {
    loadCookingRotation();
  }, [loadCookingRotation]);

  useEffect(() => {
    if (cookingRotation?.memberSequence) {
      const ids = cookingRotation.memberSequence.split(',').filter(id => id.trim());
      setRotationOrder(ids);
    } else {
      setRotationOrder([]);
    }
  }, [cookingRotation]);

  const getMemberName = (memberId: string) => {
    return members.find(m => m._id === memberId)?.name || 'Unknown';
  };

  const handleAddMember = (memberId: string) => {
    if (!rotationOrder.includes(memberId)) {
      setRotationOrder([...rotationOrder, memberId]);
    }
  };

  const handleRemoveMember = (index: number) => {
    setRotationOrder(rotationOrder.filter((_, i) => i !== index));
  };

  const handleMoveUp = (index: number) => {
    if (index > 0) {
      const newOrder = [...rotationOrder];
      [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
      setRotationOrder(newOrder);
    }
  };

  const handleMoveDown = (index: number) => {
    if (index < rotationOrder.length - 1) {
      const newOrder = [...rotationOrder];
      [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
      setRotationOrder(newOrder);
    }
  };

  const handleSave = async () => {
    if (rotationOrder.length > 0) {
      setIsSaving(true);
      try {
        await saveCookingRotation(rotationOrder);
        setIsEditing(false);
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleToggleActive = async () => {
    if (cookingRotation) {
      setIsTogglingActive(true);
      try {
        await toggleCookingRotationActive();
      } finally {
        setIsTogglingActive(false);
      }
    }
  };

  const availableMembers = members.filter(m => !rotationOrder.includes(m._id));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="bg-white rounded-2xl p-6 shadow-sm"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-gray-800">Cooking Rotation</h2>
          {cookingRotation && (
            <motion.div
              animate={{ opacity: cookingRotation.isActive ? 1 : 0.5 }}
              className={`px-3 py-1 rounded-full text-xs font-semibold text-white ${
                cookingRotation.isActive ? 'bg-green-500' : 'bg-gray-400'
              }`}
            >
              {cookingRotation.isActive ? '🟢 Active' : '⚫ Inactive'}
            </motion.div>
          )}
        </div>
        {!isEditing && (
          <div className="flex gap-2">
            {cookingRotation && rotationOrder.length > 0 && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleToggleActive}
                disabled={isTogglingActive}
                className={`${
                  cookingRotation.isActive
                    ? 'bg-red-500 hover:bg-red-600'
                    : 'bg-green-500 hover:bg-green-600'
                } disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors`}
              >
                <Power className="w-5 h-5" />
                {cookingRotation.isActive ? 'Turn Off' : 'Turn On'}
              </motion.button>
            )}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsEditing(true)}
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Edit Rotation
            </motion.button>
          </div>
        )}
      </div>

      {!isEditing ? (
        // View Mode
        <div className="space-y-4">
          {rotationOrder.length > 0 ? (
            <div className="space-y-2">
              <p className="text-sm text-gray-600 mb-3">Current rotation order (repeats daily):</p>
              {rotationOrder.map((memberId, index) => {
                const member = members.find(m => m._id === memberId);
                if (!member) return null;
                
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div className="text-sm font-bold text-gray-500 w-6 text-center">
                      {index + 1}
                    </div>
                    <div className={`${member.color} w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs`}>
                      {member.avatar}
                    </div>
                    <span className="font-semibold text-gray-800">{member.name}</span>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No cooking rotation set yet. Click "Edit Rotation" to create one.</p>
            </div>
          )}
        </div>
      ) : (
        // Edit Mode
        <div className="space-y-4">
          <p className="text-sm text-gray-600 mb-4">Rotation repeats continuously (1 → 2 → 3 → 4 → 1 → ...)</p>
          
          {/* Current Rotation Order */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Cooking Order</label>
            {rotationOrder.length > 0 ? (
              <div className="space-y-2 mb-4">
                {rotationOrder.map((memberId, index) => {
                  const member = members.find(m => m._id === memberId);
                  if (!member) return null;
                  
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200"
                    >
                      <div className="text-sm font-bold text-gray-500 w-6 text-center">
                        {index + 1}
                      </div>
                      <div className={`${member.color} w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0`}>
                        {member.avatar}
                      </div>
                      <span className="font-semibold text-gray-800 flex-1">{member.name}</span>
                      <div className="flex gap-1">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleMoveUp(index)}
                          disabled={index === 0}
                          className="text-gray-400 hover:text-gray-600 disabled:opacity-30 p-1"
                          title="Move up"
                        >
                          ↑
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleMoveDown(index)}
                          disabled={index === rotationOrder.length - 1}
                          className="text-gray-400 hover:text-gray-600 disabled:opacity-30 p-1"
                          title="Move down"
                        >
                          ↓
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleRemoveMember(index)}
                          className="text-red-500 hover:text-red-700 p-1"
                          title="Remove"
                        >
                          <X className="w-4 h-4" />
                        </motion.button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-4 text-gray-500 bg-gray-50 rounded-lg border border-gray-200">
                No members in rotation yet. Add members below.
              </div>
            )}
          </div>

          {/* Available Members to Add */}
          {availableMembers.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Add Members</label>
              <div className="grid grid-cols-2 gap-2">
                {availableMembers.map((member) => (
                  <motion.button
                    key={member._id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleAddMember(member._id)}
                    className="flex items-center gap-2 p-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors text-sm"
                  >
                    <div className={`${member.color} w-6 h-6 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0`}>
                      {member.avatar}
                    </div>
                    <span className="font-medium text-gray-800 truncate">{member.name}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 mt-6 pt-4 border-t border-gray-200">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setIsEditing(false);
                if (cookingRotation?.memberSequence) {
                  const ids = cookingRotation.memberSequence.split(',').filter(id => id.trim());
                  setRotationOrder(ids);
                } else {
                  setRotationOrder([]);
                }
              }}
              className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              Cancel
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSave}
              disabled={isSaving || rotationOrder.length === 0}
              className="flex-1 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Saving...' : 'Save Rotation'}
            </motion.button>
          </div>
        </div>
      )}
    </motion.div>
  );
}
