import React from 'react';
import { createRoot } from 'react-dom/client';
import '@syncfusion/ej2/material.css';
import '../../src/styles/index.css';
import '../../src/styles/theme.css';
import { ThemeToggle } from '../../src/components/ThemeToggle';
import { registerLicense } from '@syncfusion/ej2-base';
if (import.meta.env.VITE_SYNCFUSION_KEY) registerLicense(import.meta.env.VITE_SYNCFUSION_KEY);
import { AlertsGrid } from '../../src/components/AlertsGrid';
import { SensorsGrid } from '../../src/components/SensorsGrid';
import { TimeSeriesChart } from '../../src/components/TimeSeriesChart';

const alerts = Array.from({ length: 30 }, (_, index) => ({
  id: `fixture-alert-${String(index + 1).padStart(2, '0')}`,
  severity: index % 3 ? 'medium' : 'high',
  sensorName: `Fixture Sensor ${String(index + 1).padStart(2, '0')}`,
  type: index % 2 ? 'threshold' : 'connectivity',
  message: `Fixture alert ${String(index + 1).padStart(2, '0')}`,
  status: 'active',
  createdAt: new Date(Date.now() - index * 60_000).toISOString(),
}));
const sensors = alerts.map((alert, index) => ({
  id: `fixture-sensor-${index + 1}`,
  name: alert.sensorName,
  type: 'pressure-sensor',
  wellName: 'Fixture Well',
  padName: 'North Pad',
  units: 'psi',
  currentValue: 40 + index,
  status: 'active',
  lastUpdate: alert.createdAt,
}));
const points = Array.from({ length: 24 }, (_, index) => ({ timestamp: new Date(Date.now() - (23 - index) * 3_600_000).toISOString(), value: 40 + Math.sin(index / 3) * 8 }));
const root = createRoot(document.getElementById('root'));
const surface = new URLSearchParams(location.search).get('surface');
root.render(<><ThemeToggle/>{surface === 'alerts' ? <AlertsGrid alerts={alerts} isLoading={false} onAcknowledge={(id) => { window.acknowledgedAlertId = id; }} /> : surface === 'chart' ? <TimeSeriesChart data={points} sensorName="Fixture Sensor" units="psi" isLoading={false} /> : <SensorsGrid sensors={sensors} isLoading={false} onRowClick={(id) => { window.selectedSensorId = id; }} />}</>);
