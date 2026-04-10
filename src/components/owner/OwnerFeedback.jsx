import React, { useEffect, useState } from 'react';

export default function OwnerFeedback({ salonId, token }) {
  const [state, setState] = useState({
    feedbackList: [],
    loading: true,
    expandedNotes: {}, // { feedbackId: true/false } to track which notes are expanded
  });

  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};

  const loadFeedback = async () => {
    if (!salonId) {
      setState((prev) => ({ ...prev, loading: false }));
      return;
    }

    setState((prev) => ({ ...prev, loading: true }));

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/feedback/pending/${encodeURIComponent(salonId)}`,
        {
          headers: authHeader,
        }
      );

      if (!res.ok) {
        setState((prev) => ({ ...prev, feedbackList: [], loading: false }));
        return;
      }

      const data = await res.json();

      setState((prev) => ({
        ...prev,
        feedbackList: data.ok ? data.feedback || [] : [],
        loading: false,
      }));
    } catch (err) {
      console.error('Feedback load error:', err);
      setState((prev) => ({ ...prev, feedbackList: [], loading: false }));
    }
  };

  useEffect(() => {
    loadFeedback();
  }, [salonId, token]);

  const approveFeedback = async (id) => {
    if (!confirm('Approve this feedback?')) return;

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/feedback/approve/${id}`,
        {
          method: 'POST',
          headers: authHeader,
        }
      );

      if (!res.ok) {
        alert('Failed to approve');
        return;
      }

      loadFeedback();
    } catch (err) {
      alert('Network error');
    }
  };

  const deleteFeedback = async (id) => {
    if (!confirm('Delete this feedback?')) return;

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/feedback/delete/${id}`,
        {
          method: 'POST',
          headers: authHeader,
        }
      );

      if (!res.ok) {
        alert('Failed to delete');
        return;
      }

      loadFeedback();
    } catch (err) {
      alert('Network error');
    }
  };

  const toggleNote = (id) => {
    setState((prev) => ({
      ...prev,
      expandedNotes: {
        ...prev.expandedNotes,
        [id]: !prev.expandedNotes[id],
      },
    }));
  };

  if (state.loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#371238] to-[#2a0d2b] flex items-center justify-center">
        <div className="text-purple-300 text-lg">Loading feedback...</div>
      </div>
    );
  }

  return (
    <section className="min-h-screen rounded-2xl bg-gradient-to-b from-[#371238] to-[#2a0d2b] text-gray-100 px-4 py-6 md:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 md:mb-8">
          Customer Feedback (Pending Approval)
        </h2>

        {state.feedbackList.length === 0 ? (
          <div className="bg-[#FCEBFF]/8 backdrop-blur-sm border border-purple-700/30 rounded-xl p-8 text-center text-purple-300">
            No pending feedback at the moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {state.feedbackList.map((feedback) => {
              const isExpanded = state.expandedNotes[feedback.id];
              const note = feedback.note || '—';
              const isLongNote = note.length > 100;
              const displayNote = isLongNote && !isExpanded ? note.substring(0, 150) + '...' : note;

              return (
                <div
                  key={feedback.id}
                  className="bg-[#FCEBFF]/8 backdrop-blur-sm border border-purple-700/30 rounded-xl p-5 md:p-6 shadow-lg hover:shadow-xl transition-all flex flex-col"
                >
                  <div className="flex-1 space-y-3">
                    <div className="flex items-baseline gap-3">
                      <span className="text-purple-300 font-medium min-w-[100px]">
                        Customer:
                      </span>
                      <span className="text-white font-medium">
                        {feedback.customerName || 'Anonymous'}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-3">
                      <span className="text-purple-300 font-medium min-w-[100px]">
                        Service:
                      </span>
                      <span className="text-gray-200">
                        {feedback.serviceName || '—'}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-3">
                      <span className="text-purple-300 font-medium min-w-[100px]">
                        Staff:
                      </span>
                      <span className="text-gray-200">
                        {feedback.staffName || '—'}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-3">
                      <span className="text-purple-300 font-medium min-w-[100px]">
                        Salon Rating:
                      </span>
                      <span className="text-[#FA891A] font-bold text-lg">
                        {feedback.overallSalonRating || 0} / 5
                      </span>
                    </div>

                    <div className="pt-3 border-t border-purple-800/40">
                      <div className="text-purple-300 font-medium mb-1.5">Note:</div>
                      <div className="text-gray-200 whitespace-pre-wrap break-words">
                        {displayNote}
                      </div>

                      {isLongNote && (
                        <button
                          onClick={() => toggleNote(feedback.id)}
                          className="mt-2 text-[#FA891A] hover:text-orange-400 text-sm font-medium flex items-center gap-1 transition-colors"
                        >
                          {isExpanded ? 'View less' : 'View more'}
                          <span className="text-base">
                            {isExpanded ? '▲' : '▼'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-row md:flex-col gap-3 mt-5 md:mt-4 self-start md:self-end">
                    {/* Uncomment when approval flow is ready */}
                    {/* {!feedback.approved && (
                      <button
                        onClick={() => approveFeedback(feedback.id)}
                        className="px-5 py-2 bg-[#22C55E] hover:bg-green-600 text-white font-medium rounded-lg transition-colors shadow-sm"
                      >
                        Approve
                      </button>
                    )} */}

                    <button
                      onClick={() => deleteFeedback(feedback.id)}
                      className="px-5 py-2 bg-[#E60A0D]/80 hover:bg-[#E60A0D] text-white font-medium rounded-lg transition-colors shadow-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}