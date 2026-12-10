import { useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSignals } from '../hooks/queries';
import { Layout, PageHeader, Card, LoadingState, ErrorState } from '../components';
import {
  SignalCard,
  SignalFilterBar,
  SignalContextDrawer,
  SignalFeedEmptyState,
} from '../components/signals';

/**
 * SignalsPage - Main page for the Signal Feed
 *
 * Displays a prioritized feed of signals (drift, escalations)
 * sorted by score. Users can filter by type and status,
 * and view detailed context for any signal.
 */
export const SignalsPage = () => {
  const { getEffectiveTenantId } = useAuth();
  const tenantId = getEffectiveTenantId();

  // Filter state
  const [filters, setFilters] = useState({
    type: null,
    status: null,
    limit: 20,
  });

  // Selected signal for context drawer
  const [selectedSignal, setSelectedSignal] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Fetch signals
  const { data, isLoading, isError, error, refetch } = useSignals(tenantId, filters);

  const signals = data?.signals || [];
  const totalCount = data?.pagination?.total || signals.length;
  const hasFilters = filters.type !== null || filters.status !== null;

  // Filter handlers
  const handleTypeChange = useCallback((type) => {
    setFilters(prev => ({ ...prev, type, cursor: null }));
  }, []);

  const handleStatusChange = useCallback((status) => {
    setFilters(prev => ({ ...prev, status, cursor: null }));
  }, []);

  // Signal interaction handlers
  const handleViewContext = useCallback((signal) => {
    setSelectedSignal(signal);
    setIsDrawerOpen(true);
  }, []);

  const handleCardClick = useCallback((signal) => {
    setSelectedSignal(signal);
    setIsDrawerOpen(true);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setIsDrawerOpen(false);
    // Delay clearing signal to allow close animation
    setTimeout(() => setSelectedSignal(null), 300);
  }, []);

  // Load more handler (for future pagination)
  const handleLoadMore = useCallback(() => {
    setFilters(prev => ({ ...prev, cursor: data?.pagination?.nextCursor }));
  }, [data?.pagination?.nextCursor]);

  return (
    <Layout>
      <PageHeader
        title="Signal Feed"
        subtitle="What changed that you should care about?"
      />

      <div className="p-4 sm:p-6 lg:p-8">
        {/* Filters */}
        <SignalFilterBar
          selectedType={filters.type}
          selectedStatus={filters.status}
          onTypeChange={handleTypeChange}
          onStatusChange={handleStatusChange}
          totalCount={!isLoading ? totalCount : undefined}
        />

        {/* Content */}
        <Card>
          {isLoading ? (
            <LoadingState message="Loading signals..." />
          ) : isError ? (
            <ErrorState
              title="Failed to load signals"
              message={error?.message || 'An error occurred while fetching signals.'}
              onRetry={refetch}
            />
          ) : signals.length === 0 ? (
            <SignalFeedEmptyState
              type={filters.type}
              status={filters.status}
              hasFilters={hasFilters}
            />
          ) : (
            <div className="p-4 sm:p-6">
              {/* Signal Grid */}
              <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2">
                {signals.map((signal) => (
                  <SignalCard
                    key={signal.id}
                    signal={signal}
                    onViewContext={handleViewContext}
                    onClick={handleCardClick}
                  />
                ))}
              </div>

              {/* Load More */}
              {data?.pagination?.hasMore && (
                <div className="mt-6 flex justify-center">
                  <button
                    onClick={handleLoadMore}
                    className="
                      px-6 py-2 text-sm font-medium
                      text-primary-600 bg-primary-50
                      hover:bg-primary-100
                      rounded-lg transition-colors
                      focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
                    "
                  >
                    Next page of signals
                  </button>
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Signal Feed Info Card */}
        <Card className="mt-6">
          <div className="p-4 sm:p-6">
            <div className="flex items-start gap-4">
              <span className="text-3xl">💡</span>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  About Signal Feed
                </h3>
                <p className="text-sm text-gray-600">
                  Signals are automatically generated when we detect meaningful changes in your operations.
                  <strong className="text-gray-900"> Drift signals</strong> indicate sensor readings trending
                  away from baseline, while <strong className="text-gray-900">Escalation signals</strong> appear
                  when alert frequency spikes above normal levels. Each signal is scored 0-100 based on
                  severity, magnitude, and business criticality.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Context Drawer */}
      <SignalContextDrawer
        signal={selectedSignal}
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
      />
    </Layout>
  );
};

export default SignalsPage;
