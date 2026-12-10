import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardAPI, alertsAPI, sensorsAPI, aiAPI, signalsAPI } from '../services/api-client';
import {
  mockDashboardData,
  mockAlerts,
  mockSensors,
  mockTimeSeriesData,
} from '../services/mock-data';

/**
 * @fileoverview React Query hooks for data fetching and mutations.
 * Provides centralized data fetching with automatic caching, background
 * refetching, and optimistic updates for the Workside Signals application.
 */

/** Toggle between API and mock data based on environment variable */
const USE_BACKEND_API = import.meta.env.VITE_USE_BACKEND_API !== 'false';

// ==================== Dashboard Queries ====================

/**
 * Fetches dashboard summary data for a tenant.
 * Includes alert counts, sensor status, and recent activity.
 *
 * @param {string} tenantId - The tenant ID to fetch dashboard data for
 * @returns {import('@tanstack/react-query').UseQueryResult<Object>} Query result with dashboard data
 * @property {Object} data - Dashboard summary containing counts and statistics
 * @property {boolean} isLoading - True while initial data is loading
 * @property {Error|null} error - Error object if query failed
 *
 * @example
 * const { data, isLoading, error } = useDashboardSummary(tenantId);
 * if (data) {
 *   console.log(data.alertCount, data.sensorCount);
 * }
 */
export const useDashboardSummary = (tenantId) => {
  return useQuery({
    queryKey: ['dashboard', tenantId],
    queryFn: async () => {
      if (USE_BACKEND_API) {
        return await dashboardAPI.getSummary();
      }
      // Fallback to mock data
      return mockDashboardData;
    },
    enabled: !!tenantId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

// ==================== Alerts Queries ====================

/**
 * @typedef {Object} AlertFilters
 * @property {string|null} [severity] - Filter by severity (critical, high, medium, low)
 * @property {string|null} [status] - Filter by status (active, acknowledged, resolved)
 * @property {string} [searchTerm] - Search term to filter alerts by sensor name or message
 */

/**
 * Fetches alert summary/aggregation for dashboard.
 * More efficient than fetching all alerts when only counts are needed.
 *
 * @param {string} tenantId - The tenant ID (used for query key)
 * @returns {import('@tanstack/react-query').UseQueryResult<Object>} Query result with summary
 *
 * @example
 * const { data } = useAlertSummary(tenantId);
 * // data: { total: 15, bySeverity: { critical: 2, high: 5, ... }, byStatus: { active: 10, ... } }
 */
export const useAlertSummary = (tenantId) => {
  return useQuery({
    queryKey: ['alerts', 'summary', tenantId],
    queryFn: async () => {
      if (USE_BACKEND_API) {
        return await alertsAPI.getAlertSummary();
      }
      // Fallback to mock calculation
      const total = mockAlerts.length;
      const bySeverity = mockAlerts.reduce((acc, alert) => {
        acc[alert.severity] = (acc[alert.severity] || 0) + 1;
        return acc;
      }, {});
      const byStatus = mockAlerts.reduce((acc, alert) => {
        acc[alert.status] = (acc[alert.status] || 0) + 1;
        return acc;
      }, {});
      return { total, bySeverity, byStatus };
    },
    enabled: !!tenantId,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
};

/**
 * Fetches alerts for a tenant with optional filtering.
 * Results are sorted by creation date (newest first).
 *
 * @param {string} tenantId - The tenant ID to fetch alerts for
 * @param {AlertFilters} [filters={}] - Optional filters to apply
 * @returns {import('@tanstack/react-query').UseQueryResult<Array>} Query result with alerts array
 *
 * @example
 * const { data: alerts } = useAlerts(tenantId, { severity: 'critical', status: 'active' });
 */
export const useAlerts = (tenantId, filters = {}) => {
  const { severity = null, status = null, searchTerm = '' } = filters;

  return useQuery({
    queryKey: ['alerts', tenantId, { severity, status, searchTerm }],
    queryFn: async () => {
      if (USE_BACKEND_API) {
        const alerts = await alertsAPI.getAlerts({ severity, status });

        // Apply client-side search if needed
        if (searchTerm) {
          return alerts.filter(
            alert =>
              alert.sensorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
              alert.message?.toLowerCase().includes(searchTerm.toLowerCase())
          );
        }

        return alerts;
      }

      // Fallback to mock data
      let filtered = [...mockAlerts];

      if (severity) {
        filtered = filtered.filter(alert => alert.severity === severity);
      }

      if (status) {
        filtered = filtered.filter(alert => alert.status === status);
      }

      if (searchTerm) {
        filtered = filtered.filter(
          alert =>
            alert.sensorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            alert.message.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      return filtered.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
    },
    enabled: !!tenantId,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
};

/**
 * Fetches a single alert by ID.
 *
 * @param {string} alertId - The alert ID to fetch
 * @returns {import('@tanstack/react-query').UseQueryResult<Object>} Query result with alert object
 */
export const useAlert = (alertId) => {
  return useQuery({
    queryKey: ['alert', alertId],
    queryFn: async () => {
      if (USE_BACKEND_API) {
        return await alertsAPI.getAlert(alertId);
      }
      // Fallback to mock data
      return mockAlerts.find(alert => alert.id === alertId);
    },
    enabled: !!alertId,
  });
};

/**
 * Mutation hook for updating alert status.
 * Automatically invalidates related queries on success.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult} Mutation result
 *
 * @example
 * const updateStatus = useUpdateAlertStatus();
 * updateStatus.mutate({ alertId: 'alert-123', status: 'acknowledged' });
 */
export const useUpdateAlertStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ alertId, status }) => {
      if (USE_BACKEND_API) {
        return await alertsAPI.updateAlertStatus(alertId, status);
      }

      // Fallback to mock data
      const alert = mockAlerts.find(a => a.id === alertId);
      if (alert) {
        alert.status = status;
        alert.acknowledgedAt = new Date().toISOString();
        alert.acknowledgedBy = 'current-user@workside.com';
      }

      return alert;
    },
    onSuccess: (updatedAlert) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      if (updatedAlert?.id) {
        queryClient.invalidateQueries({ queryKey: ['alert', updatedAlert.id] });
      }
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (error) => {
      console.error('Failed to update alert status:', error);
      // Toast notification would be handled by the component
    },
  });
};

/**
 * Mutation hook for deleting an alert.
 * Automatically invalidates related queries on success.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult} Mutation result
 *
 * @example
 * const deleteAlert = useDeleteAlert();
 * deleteAlert.mutate('alert-123');
 */
export const useDeleteAlert = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (alertId) => {
      if (USE_BACKEND_API) {
        return await alertsAPI.deleteAlert(alertId);
      }

      // Fallback to mock data
      const index = mockAlerts.findIndex(a => a.id === alertId);
      if (index !== -1) {
        mockAlerts.splice(index, 1);
      }
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (error) => {
      console.error('Failed to delete alert:', error);
    },
  });
};

// ==================== Sensors Queries ====================

/**
 * Fetches all sensors for a tenant.
 *
 * @param {string} tenantId - The tenant ID to fetch sensors for
 * @returns {import('@tanstack/react-query').UseQueryResult<Array>} Query result with sensors array
 */
export const useSensors = (tenantId) => {
  return useQuery({
    queryKey: ['sensors', tenantId],
    queryFn: async () => {
      if (USE_BACKEND_API) {
        return await sensorsAPI.getSensors();
      }
      // Fallback to mock data
      return mockSensors;
    },
    enabled: !!tenantId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

/**
 * Fetches a single sensor by ID.
 *
 * @param {string} sensorId - The sensor ID to fetch
 * @returns {import('@tanstack/react-query').UseQueryResult<Object>} Query result with sensor object
 */
export const useSensor = (sensorId) => {
  return useQuery({
    queryKey: ['sensor', sensorId],
    queryFn: async () => {
      if (USE_BACKEND_API) {
        return await sensorsAPI.getSensor(sensorId);
      }
      // Fallback to mock data
      return mockSensors.find(sensor => sensor.id === sensorId);
    },
    enabled: !!sensorId,
  });
};

/**
 * Fetches time series data for a sensor.
 *
 * @param {string} sensorId - The sensor ID to fetch time series for
 * @param {string} [period='24h'] - Time period (e.g., '1h', '24h', '7d', '30d')
 * @returns {import('@tanstack/react-query').UseQueryResult<Array>} Query result with time series data
 */
export const useTimeSeries = (sensorId, period = '24h') => {
  return useQuery({
    queryKey: ['timeseries', sensorId, period],
    queryFn: async () => {
      if (USE_BACKEND_API) {
        return await sensorsAPI.getTimeSeries(sensorId, period);
      }
      // Fallback to mock data
      return mockTimeSeriesData(sensorId);
    },
    enabled: !!sensorId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 3, // Retry failed requests up to 3 times
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
  });
};

/**
 * Mutation hook for creating a new sensor.
 * Automatically invalidates sensors query on success.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult} Mutation result
 *
 * @example
 * const createSensor = useCreateSensor();
 * createSensor.mutate({ name: 'New Sensor', type: 'pressure', location: 'Well A' });
 */
export const useCreateSensor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newSensor) => {
      if (USE_BACKEND_API) {
        return await sensorsAPI.createSensor(newSensor);
      }

      // Fallback to mock data
      const sensor = {
        ...newSensor,
        id: `sensor-${Date.now()}`,
      };
      mockSensors.push(sensor);

      return sensor;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sensors'] });
    },
    onError: (error) => {
      console.error('Failed to create sensor:', error);
    },
  });
};

/**
 * Mutation hook for updating an existing sensor.
 * Automatically invalidates related queries on success.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult} Mutation result
 *
 * @example
 * const updateSensor = useUpdateSensor();
 * updateSensor.mutate({ sensorId: 'sensor-123', updates: { status: 'offline' } });
 */
export const useUpdateSensor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ sensorId, updates }) => {
      if (USE_BACKEND_API) {
        return await sensorsAPI.updateSensor(sensorId, updates);
      }

      // Fallback to mock data
      const sensor = mockSensors.find(s => s.id === sensorId);
      if (sensor) {
        Object.assign(sensor, updates);
      }

      return sensor;
    },
    onSuccess: (updatedSensor) => {
      queryClient.invalidateQueries({ queryKey: ['sensors'] });
      if (updatedSensor?.id) {
        queryClient.invalidateQueries({ queryKey: ['sensor', updatedSensor.id] });
      }
    },
    onError: (error) => {
      console.error('Failed to update sensor:', error);
    },
  });
};

/**
 * Mutation hook for deleting a sensor.
 * Automatically invalidates related queries on success.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult} Mutation result
 *
 * @example
 * const deleteSensor = useDeleteSensor();
 * deleteSensor.mutate('sensor-123');
 */
export const useDeleteSensor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sensorId) => {
      if (USE_BACKEND_API) {
        return await sensorsAPI.deleteSensor(sensorId);
      }

      // Fallback to mock data
      const index = mockSensors.findIndex(s => s.id === sensorId);
      if (index !== -1) {
        mockSensors.splice(index, 1);
      }
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sensors'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (error) => {
      console.error('Failed to delete sensor:', error);
    },
  });
};

// ==================== AI Queries ====================

/**
 * @typedef {Object} AIExplanation
 * @property {string} explanation - AI-generated explanation of the alert
 * @property {string} confidence - Confidence level of the explanation
 * @property {string} timestamp - ISO timestamp of when explanation was generated
 */

/**
 * Mutation hook for getting AI explanation of an alert.
 * Uses OpenAI to analyze alert context and provide insights.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult<AIExplanation>} Mutation result
 *
 * @example
 * const explainAlert = useAIExplainAlert();
 * explainAlert.mutate({ alert, sensor, recentData });
 */
export const useAIExplainAlert = () => {
  return useMutation({
    mutationFn: async ({ alert, sensor, recentData }) => {
      if (USE_BACKEND_API) {
        return await aiAPI.explainAlert(alert, sensor, recentData);
      }

      // Fallback stub response
      return {
        explanation: 'AI explanation not available in mock mode. Enable backend API to use this feature.',
        confidence: 'n/a',
        timestamp: new Date().toISOString(),
      };
    },
    onError: (error) => {
      console.error('AI explanation failed:', error);
    },
  });
};

/**
 * Mutation hook for getting AI-suggested actions for an alert.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult} Mutation result
 */
export const useAISuggestActions = () => {
  return useMutation({
    mutationFn: async ({ alert, sensor }) => {
      if (USE_BACKEND_API) {
        return await aiAPI.suggestActions(alert, sensor);
      }

      // Fallback stub response
      return {
        actions: 'AI suggested actions not available in mock mode. Enable backend API to use this feature.',
        timestamp: new Date().toISOString(),
      };
    },
    onError: (error) => {
      console.error('AI action suggestion failed:', error);
    },
  });
};

/**
 * Mutation hook for AI-powered anomaly detection in sensor data.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult} Mutation result
 */
export const useAIDetectAnomalies = () => {
  return useMutation({
    mutationFn: async ({ sensorId, timeSeriesData }) => {
      if (USE_BACKEND_API) {
        return await aiAPI.detectAnomalies(sensorId, timeSeriesData);
      }

      // Fallback stub response
      return {
        sensorId,
        analysis: 'AI anomaly detection not available in mock mode. Enable backend API to use this feature.',
        statistics: null,
        timestamp: new Date().toISOString(),
      };
    },
    onError: (error) => {
      console.error('AI anomaly detection failed:', error);
    },
  });
};

// ==================== Signal Feed Queries ====================

/**
 * @typedef {Object} SignalFilters
 * @property {string|null} [type] - Filter by signal type (drift, escalation)
 * @property {string|null} [status] - Filter by status (active, acknowledged, expired)
 * @property {number} [limit] - Maximum number of signals to return
 * @property {string} [cursor] - Pagination cursor for next page
 */

/**
 * Mock signal data for development/demo when backend is unavailable
 */
const mockSignals = [
  {
    id: 'sig_mock_001',
    type: 'drift',
    status: 'active',
    severity: 'high',
    score: 82,
    scoreBand: 'ACT_SOON',
    assetId: 'wellpad-alpha',
    assetName: 'Wellpad Alpha',
    sensorId: 'sensor-001',
    sensorName: 'Pressure Sensor A1',
    summary: 'Pressure trending 15% above baseline over 48 hours',
    headline: 'Pressure drifting high on Wellpad Alpha',
    timeWindow: { start: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(), end: new Date().toISOString() },
    context: {
      baselineAvg: 120,
      currentAvg: 138,
      deltaPercent: 15,
      trendDirection: 'increasing',
    },
    scoreComponents: {
      base: 30,
      severity: 24,
      magnitude: 12,
      velocity: 8,
      criticality: 8,
      recency: 5,
      noisePenalty: 5,
    },
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'sig_mock_002',
    type: 'escalation',
    status: 'active',
    severity: 'critical',
    score: 91,
    scoreBand: 'ACT_SOON',
    assetId: 'compressor-bravo',
    assetName: 'Compressor Bravo',
    sensorId: null,
    sensorName: null,
    summary: '8 alerts in last 12 hours vs baseline of 2',
    headline: 'Alert spike on Compressor Bravo',
    timeWindow: { start: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), end: new Date().toISOString() },
    context: {
      alertCount: 8,
      baselineAlertCount: 2,
      multiplier: 4.0,
      severityBreakdown: { critical: 2, high: 3, medium: 3 },
    },
    scoreComponents: {
      base: 40,
      severity: 30,
      magnitude: 15,
      velocity: 10,
      criticality: 6,
      recency: 0,
      noisePenalty: 10,
    },
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'sig_mock_003',
    type: 'drift',
    status: 'active',
    severity: 'medium',
    score: 58,
    scoreBand: 'MONITOR',
    assetId: 'tank-charlie',
    assetName: 'Storage Tank Charlie',
    sensorId: 'sensor-042',
    sensorName: 'Temperature Sensor T3',
    summary: 'Temperature running 8% below normal range',
    headline: 'Temperature drift on Tank Charlie',
    timeWindow: { start: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(), end: new Date().toISOString() },
    context: {
      baselineAvg: 85,
      currentAvg: 78,
      deltaPercent: -8,
      trendDirection: 'decreasing',
    },
    scoreComponents: {
      base: 30,
      severity: 12,
      magnitude: 8,
      velocity: 4,
      criticality: 6,
      recency: 3,
      noisePenalty: 5,
    },
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

/**
 * Fetches signals for the Signal Feed with optional filtering.
 * Returns paginated results sorted by score (highest first).
 *
 * @param {string} tenantId - The tenant ID (used for query key)
 * @param {SignalFilters} [filters={}] - Optional filters to apply
 * @returns {import('@tanstack/react-query').UseQueryResult<Object>} Query result with signals array and pagination
 *
 * @example
 * const { data } = useSignals(tenantId, { type: 'drift', status: 'active' });
 * // data: { signals: [...], pagination: { total, hasMore, nextCursor } }
 */
export const useSignals = (tenantId, filters = {}) => {
  const { type = null, status = null, limit = 20, cursor = null } = filters;

  return useQuery({
    queryKey: ['signals', tenantId, { type, status, limit, cursor }],
    queryFn: async () => {
      if (USE_BACKEND_API) {
        const result = await signalsAPI.list({ tenantId, type, status, limit, cursor });
        return result;
      }

      // Fallback to mock data
      let filtered = [...mockSignals];

      if (type) {
        filtered = filtered.filter(signal => signal.type === type);
      }

      if (status) {
        filtered = filtered.filter(signal => signal.status === status);
      }

      // Sort by score descending
      filtered.sort((a, b) => b.score - a.score);

      return {
        signals: filtered.slice(0, limit),
        pagination: {
          total: filtered.length,
          hasMore: false,
          nextCursor: null,
        },
      };
    },
    enabled: !!tenantId,
    staleTime: 1 * 60 * 1000, // 1 minute - signals update frequently
    refetchInterval: 2 * 60 * 1000, // Auto-refetch every 2 minutes
  });
};

/**
 * Fetches a single signal by ID with full context details.
 *
 * @param {string} signalId - The signal ID to fetch
 * @returns {import('@tanstack/react-query').UseQueryResult<Object>} Query result with signal details
 *
 * @example
 * const { data: signal, isLoading } = useSignalById(signalId);
 */
export const useSignalById = (signalId) => {
  return useQuery({
    queryKey: ['signals', 'detail', signalId],
    queryFn: async () => {
      if (USE_BACKEND_API) {
        return await signalsAPI.getById(signalId);
      }

      // Fallback to mock data
      const signal = mockSignals.find(s => s.id === signalId);
      if (!signal) {
        throw new Error('Signal not found');
      }
      return signal;
    },
    enabled: !!signalId,
    staleTime: 30 * 1000, // 30 seconds
  });
};

/**
 * Fetches signals for a specific asset.
 *
 * @param {string} assetId - The asset ID
 * @param {SignalFilters} [filters={}] - Optional filters
 * @returns {import('@tanstack/react-query').UseQueryResult<Object>} Query result with signals for the asset
 *
 * @example
 * const { data } = useSignalsByAsset('wellpad-alpha', { type: 'drift' });
 */
export const useSignalsByAsset = (assetId, filters = {}) => {
  const { type = null, status = null, limit = 10 } = filters;

  return useQuery({
    queryKey: ['signals', 'asset', assetId, { type, status, limit }],
    queryFn: async () => {
      if (USE_BACKEND_API) {
        return await signalsAPI.getByAsset(assetId, { type, status, limit });
      }

      // Fallback to mock data
      let filtered = mockSignals.filter(s => s.assetId === assetId);

      if (type) {
        filtered = filtered.filter(signal => signal.type === type);
      }

      if (status) {
        filtered = filtered.filter(signal => signal.status === status);
      }

      filtered.sort((a, b) => b.score - a.score);

      return {
        signals: filtered.slice(0, limit),
        pagination: {
          total: filtered.length,
          hasMore: false,
          nextCursor: null,
        },
      };
    },
    enabled: !!assetId,
    staleTime: 1 * 60 * 1000,
  });
};
