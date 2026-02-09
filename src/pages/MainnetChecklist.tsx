import React, { useState, useEffect } from 'react';
import { CheckCircle, Circle, AlertTriangle, Rocket, Shield, TrendingUp } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface ChecklistItem {
  id: string;
  task: string;
  category: 'pre_deployment' | 'deployment' | 'post_deployment';
  completed: boolean;
  completed_by: string | null;
  completed_at: string | null;
  notes: string | null;
  priority: number;
}

export default function MainnetChecklist() {
  const { user } = useAuth();
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    loadChecklist();
    checkAdminStatus();
  }, [user]);

  const checkAdminStatus = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    setIsAdmin(data?.role === 'admin');
  };

  const loadChecklist = async () => {
    try {
      const { data, error } = await supabase
        .from('mainnet_deployment_checklist')
        .select('*')
        .order('priority', { ascending: true })
        .order('created_at', { ascending: true });

      if (error) throw error;
      setItems(data || []);
    } catch (error) {
      console.error('Error loading checklist:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleItem = async (itemId: string, completed: boolean) => {
    if (!isAdmin) return;

    try {
      const { error } = await supabase
        .from('mainnet_deployment_checklist')
        .update({
          completed,
          completed_by: completed ? user?.id : null,
          completed_at: completed ? new Date().toISOString() : null
        })
        .eq('id', itemId);

      if (error) throw error;
      await loadChecklist();
    } catch (error) {
      console.error('Error updating item:', error);
    }
  };

  const addNote = async (itemId: string, notes: string) => {
    if (!isAdmin) return;

    try {
      const { error } = await supabase
        .from('mainnet_deployment_checklist')
        .update({ notes })
        .eq('id', itemId);

      if (error) throw error;
      await loadChecklist();
    } catch (error) {
      console.error('Error adding note:', error);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'pre_deployment':
        return <Shield className="w-6 h-6 text-blue-500" />;
      case 'deployment':
        return <Rocket className="w-6 h-6 text-green-500" />;
      case 'post_deployment':
        return <TrendingUp className="w-6 h-6 text-purple-500" />;
      default:
        return null;
    }
  };

  const getCategoryTitle = (category: string) => {
    switch (category) {
      case 'pre_deployment':
        return 'Pre-Deployment';
      case 'deployment':
        return 'Deployment';
      case 'post_deployment':
        return 'Post-Deployment';
      default:
        return category;
    }
  };

  const getProgress = (category: string) => {
    const categoryItems = items.filter(item => item.category === category);
    const completed = categoryItems.filter(item => item.completed).length;
    return {
      completed,
      total: categoryItems.length,
      percentage: categoryItems.length > 0 ? (completed / categoryItems.length) * 100 : 0
    };
  };

  const categories = ['pre_deployment', 'deployment', 'post_deployment'] as const;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-green-900 to-gray-900 pt-20 flex items-center justify-center">
        <div className="text-white text-xl">Loading checklist...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-green-900 to-gray-900 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Mainnet Deployment Checklist</h1>
          <p className="text-gray-400">
            Complete all tasks before deploying to Polygon mainnet
            {!isAdmin && ' (Admin access required to modify)'}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {categories.map(category => {
            const progress = getProgress(category);
            return (
              <div key={category} className="bg-gray-800 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  {getCategoryIcon(category)}
                  <h3 className="text-xl font-bold text-white">{getCategoryTitle(category)}</h3>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Progress</span>
                    <span className="text-white font-semibold">
                      {progress.completed} / {progress.total}
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        progress.percentage === 100
                          ? 'bg-green-500'
                          : progress.percentage > 50
                          ? 'bg-yellow-500'
                          : 'bg-blue-500'
                      }`}
                      style={{ width: `${progress.percentage}%` }}
                    />
                  </div>
                  <div className="text-center">
                    <span className="text-2xl font-bold text-white">{Math.round(progress.percentage)}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {categories.map(category => {
          const categoryItems = items.filter(item => item.category === category);
          if (categoryItems.length === 0) return null;

          return (
            <div key={category} className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                {getCategoryIcon(category)}
                <h2 className="text-2xl font-bold text-white">{getCategoryTitle(category)}</h2>
              </div>

              <div className="space-y-3">
                {categoryItems.map(item => (
                  <div
                    key={item.id}
                    className={`bg-gray-800 rounded-xl p-6 border-2 transition-all ${
                      item.completed
                        ? 'border-green-500'
                        : item.priority === 1
                        ? 'border-red-500/50'
                        : 'border-gray-700'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <button
                        onClick={() => toggleItem(item.id, !item.completed)}
                        disabled={!isAdmin}
                        className={`flex-shrink-0 ${!isAdmin ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        {item.completed ? (
                          <CheckCircle className="w-6 h-6 text-green-500" />
                        ) : (
                          <Circle className="w-6 h-6 text-gray-500" />
                        )}
                      </button>

                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3
                              className={`text-lg font-semibold ${
                                item.completed ? 'text-gray-400 line-through' : 'text-white'
                              }`}
                            >
                              {item.task}
                            </h3>
                            {item.priority === 1 && !item.completed && (
                              <div className="flex items-center gap-2 mt-1">
                                <AlertTriangle className="w-4 h-4 text-red-500" />
                                <span className="text-red-500 text-sm font-semibold">High Priority</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {item.notes && (
                          <div className="mt-3 p-3 bg-gray-700/50 rounded-lg">
                            <p className="text-gray-300 text-sm">{item.notes}</p>
                          </div>
                        )}

                        {item.completed && item.completed_at && (
                          <p className="text-gray-400 text-sm mt-2">
                            Completed on {new Date(item.completed_at).toLocaleDateString()}
                          </p>
                        )}

                        {isAdmin && (
                          <div className="mt-3">
                            <textarea
                              placeholder="Add notes..."
                              className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-green-500"
                              rows={2}
                              defaultValue={item.notes || ''}
                              onBlur={(e) => {
                                if (e.target.value !== (item.notes || '')) {
                                  addNote(item.id, e.target.value);
                                }
                              }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        <div className="mt-8 bg-yellow-900/20 border border-yellow-500 rounded-xl p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-yellow-500 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-lg font-bold text-yellow-500 mb-2">Important Reminder</h3>
              <ul className="text-gray-300 space-y-2 text-sm">
                <li>• Complete all high-priority tasks before deployment</li>
                <li>• Test all contract functions thoroughly on testnet</li>
                <li>• Have sufficient MATIC for gas fees</li>
                <li>• Keep private keys and sensitive information secure</li>
                <li>• Have a rollback plan in case of issues</li>
                <li>• Monitor the contract closely for the first 24-48 hours</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
