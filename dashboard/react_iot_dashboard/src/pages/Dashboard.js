/**
 * Dashboard Page - Premium Futuristic AI Medical IoT Dashboard
 * Refactored with strict typography hierarchy and clean layout
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Box, 
  Container, 
  Typography, 
  AppBar, 
  Toolbar,
  CircularProgress,
  Alert,
  Snackbar,
  Button,
  Chip,
  Grid
} from '@mui/material';
import { 
  Notifications,
  Favorite,
  LocalHospital,
  People,
  ShowChart,
  Thermostat,
  DeviceHub,
  Wifi,
} from '@mui/icons-material';
import { motion } from 'framer-motion';

import TemperatureGauge from '../components/TemperatureGauge';
import TemperatureComparison from '../components/TemperatureComparison';
import LiveChart from '../components/LiveChart';
import PatientCard from '../patients/PatientCard';
import PatientList from '../patients/PatientList';
import DeviceStatus from '../components/DeviceStatus';
import AlertPanel from '../components/AlertPanel';
import FuturisticBackground from '../components/FuturisticBackground';
import AIStatusPanel from '../components/AIStatusPanel';
import ActivityFeed from '../components/ActivityFeed';
import NotificationBell from '../components/NotificationBell';
import GlassCard, { StatCard } from '../components/GlassCard';
import { designTokens } from '../styles/theme';
import * as api from '../services/api';
import websocketService from '../services/websocket';
import config from '../config';

const { typography, colors, spacing, borderRadius } = designTokens;

// ============================================================================
// SECTION TITLE COMPONENT
// ============================================================================
const SectionTitle = ({ children, icon, color = colors.primary }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px', mb: spacing.sm }}>
    <Box sx={{ 
      p: '8px', 
      borderRadius: borderRadius.sm, 
      background: `${color}20`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      {React.cloneElement(icon, { sx: { fontSize: 18, color: color } })}
    </Box>
    <Typography 
      sx={{ 
        ...typography.sectionTitle,
        color: colors.textSecondary, 
      }}
    >
      {children}
    </Typography>
  </Box>
);

// ============================================================================
// PATIENT GRID COMPONENT
// ============================================================================
const PatientGrid = ({ patients, onSelectPatient, currentDeviceId }) => {
  const getStatusColor = (temp) => {
    if (!temp || temp === null) return colors.textMuted;
    if (temp >= 38) return colors.criticalRed;
    if (temp >= 37.5) return colors.warningOrange;
    return colors.medicalGreen;
  };

  const getStatusText = (temp) => {
    if (!temp || temp === null) return 'No Data';
    if (temp >= 38) return 'Critical';
    if (temp >= 37.5) return 'Warning';
    return 'Normal';
  };

  return (
    <Box sx={{ 
      display: 'grid', 
      gridTemplateColumns: {
        xs: '1fr',
        sm: 'repeat(2, 1fr)',
        md: 'repeat(3, 1fr)',
        lg: 'repeat(4, 1fr)'
      },
      gap: spacing.sm,
    }}>
      {patients && patients.length > 0 ? (
        patients.map((patient, index) => {
          const statusColor = getStatusColor(patient.new_temperature || patient.temperature);
          
          return (
            <motion.div
              key={patient.id || patient.device_id || index}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              whileHover={{ scale: 1.02 }}
              style={{ cursor: 'pointer' }}
              onClick={() => onSelectPatient(patient)}
            >
              <GlassCard 
                glowColor={statusColor} 
                padding={spacing.sm} 
                delay={index}
                onClick={() => onSelectPatient(patient)}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: '12px' }}>
                  <Box sx={{
                    width: 40,
                    height: 40,
                    borderRadius: borderRadius.md,
                    background: colors.primaryGradient,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: `0 4px 16px ${colors.primary}40`,
                  }}>
                    <Typography sx={{ fontWeight: 700, color: '#fff', fontSize: '14px' }}>
                      {patient.name?.charAt(0)?.toUpperCase() || 'P'}
                    </Typography>
                  </Box>
                  <Chip 
                    label={getStatusText(patient.new_temperature || patient.temperature)}
                    size="small"
                    sx={{
                      bgcolor: `${statusColor}15`,
                      color: statusColor,
                      fontWeight: 600,
                      fontSize: '10px',
                      height: 22,
                    }}
                  />
                </Box>

                <Typography sx={{ 
                  fontWeight: 600, 
                  color: colors.textPrimary, 
                  fontSize: '14px',
                  mb: '4px',
                }}>
                  {patient.name || 'Unknown'}
                </Typography>

                <Typography sx={{ 
                  color: colors.textMuted, 
                  fontSize: '11px',
                  fontFamily: typography.fontFamilyDigital,
                  mb: '12px',
                }}>
                  {patient.device_id}
                </Typography>

                <Box sx={{
                  p: '12px',
                  borderRadius: borderRadius.md,
                  background: colors.glassBg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                  <Box>
                    <Typography sx={{ color: colors.textMuted, fontSize: '9px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Temperature
                    </Typography>
                    <Typography sx={{ 
                      color: statusColor, 
                      fontWeight: 700, 
                      fontSize: '18px',
                      fontFamily: typography.fontFamilyDigital,
                    }}>
                      {patient.new_temperature || patient.temperature 
                        ? `${(patient.new_temperature || patient.temperature).toFixed(1)}°` 
                        : '--.-°'}
                    </Typography>
                  </Box>
                  <Box
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: statusColor,
                      boxShadow: `0 0 12px ${statusColor}`,
                    }}
                  />
                </Box>
              </GlassCard>
            </motion.div>
          );
        })
      ) : (
        <Box sx={{ gridColumn: '1 / -1', textAlign: 'center', py: spacing.lg }}>
          <People sx={{ fontSize: 40, color: colors.textMuted, mb: '8px' }} />
          <Typography sx={{ color: colors.textMuted, fontSize: '14px' }}>
            No patients registered yet
          </Typography>
        </Box>
      )}
    </Box>
  );
};

// ============================================================================
// MAIN DASHBOARD COMPONENT
// ============================================================================
const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [temperature, setTemperature] = useState(0);
  const [history, setHistory] = useState([]);
  const [patient, setPatient] = useState(null);
  const [temperatureComparison, setTemperatureComparison] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showPatients, setShowPatients] = useState(false);
  const [allPatients, setAllPatients] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  const [patientsWithTemps, setPatientsWithTemps] = useState([]);
  const [currentDeviceId, setCurrentDeviceId] = useState(config.DEFAULT_DEVICE_ID);
  const [currentPatientName, setCurrentPatientName] = useState(null);
  const [isDeviceConnected, setIsDeviceConnected] = useState(true);
  const [isRealTimeConnected, setIsRealTimeConnected] = useState(false);
  const wsRef = useRef(null);

  const fetchAllPatientsWithTemperatures = useCallback(async () => {
    try {
      const patientsData = await api.fetchAllPatients();
      setAllPatients(patientsData || []);
      
      const patientsWithTemps = await Promise.all(
        (patientsData || []).map(async (p) => {
          try {
            const comparison = await api.fetchTemperatureComparison(p.device_id, p.name);
            return {
              ...p,
              new_temperature: comparison?.new_temperature ?? null,
              temperature: comparison?.temperature ?? null,
            };
          } catch {
            return { ...p, new_temperature: null, temperature: null };
          }
        })
      );
      setPatientsWithTemps(patientsWithTemps);
    } catch (err) {
      console.error('Error fetching patients:', err);
    }
  }, []);

  // Connect to WebSocket for real-time updates
  useEffect(() => {
    // Connect to WebSocket
    websocketService.connect();
    wsRef.current = websocketService;

    // Add listener for real-time updates
    const handleWebSocketMessage = (data) => {
      if (data.type === 'temperature_update') {
        console.log('Received temperature update:', data);
        
        // Update temperature when new data arrives - always show the patient's temp who just took reading
        if (data.patient_name) {
          // Find the patient in our list who matches the update
          const matchedPatient = allPatients.find(p => 
            p.name === data.patient_name || 
            p.device_id === data.device_id
          );
          
          if (matchedPatient) {
            // Auto-select this patient and show their data
            setCurrentDeviceId(data.device_id || matchedPatient.device_id);
            setCurrentPatientName(data.patient_name);
            
            // Fetch and display this patient's data
            api.getPatient(data.device_id || matchedPatient.device_id)
              .then(patientData => {
                setPatient(patientData);
              })
              .catch(err => console.error('Error fetching patient:', err));
            
            // Update the temperature for current view
            setTemperature(data.temperature || 0);
            setIsDeviceConnected(true);
            
            // Fetch comparison for this patient
            api.fetchTemperatureComparison(
              data.device_id || matchedPatient.device_id, 
              data.patient_name
            ).then(comparison => {
              setTemperatureComparison(comparison);
            }).catch(() => setTemperatureComparison(null));
          }
        }
        
        // Also update the patient list with new temperatures
        fetchAllPatientsWithTemperatures();
        
        // Show notification for new temperature
        if (data.temperature) {
          setSnackbar({
            open: true,
            message: `New temperature reading for ${data.patient_name || 'patient'}: ${data.temperature.toFixed(1)}°C`,
            severity: 'info'
          });
        }
      } else if (data.type === 'connected' || data.eventType === 'connected') {
        setIsRealTimeConnected(true);
        console.log('Real-time connection established');
      } else if (data.type === 'disconnected') {
        setIsRealTimeConnected(false);
      }
    };

    const unsubscribe = websocketService.addListener(handleWebSocketMessage);

    // Subscribe to specific device channel
    websocketService.subscribe(currentDeviceId);

    return () => {
      unsubscribe();
      // Don't disconnect on unmount to allow reconnection
    };
  }, [currentDeviceId, allPatients, fetchAllPatientsWithTemperatures]);

  // Keep polling as backup (slower interval) when WebSocket is not available
  useEffect(() => {
    const interval = setInterval(() => {
      // Only poll if WebSocket is not connected
      const status = websocketService.getConnectionStatus();
      if (!status.isConnected) {
        fetchAllPatientsWithTemperatures();
      }
    }, 10000); // 10 seconds backup poll
    
    return () => clearInterval(interval);
  }, [fetchAllPatientsWithTemperatures]);

  const fetchDataForPatient = useCallback(async (deviceId, patientName) => {
    try {
      try {
        const tempData = await api.fetchLatestTemperature(deviceId, patientName);
        setTemperature(tempData.temperature || 0);
        setIsDeviceConnected(true);
      } catch {
        setTemperature(0);
        setIsDeviceConnected(false);
      }
      
      try {
        const historyData = await api.fetchTemperatureHistory({ 
          deviceId: deviceId,
          patientName: patientName,
          limit: config.CHART.MAX_DATA_POINTS 
        });
        setHistory(historyData.items || []);
      } catch {
        setHistory([]);
      }
      
      try {
        const comparisonData = await api.fetchTemperatureComparison(deviceId, patientName);
        setTemperatureComparison(comparisonData);
      } catch {
        setTemperatureComparison(null);
      }
      
      setLoading(false);
    } catch (err) {
      console.error('Error fetching data:', err);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        await fetchAllPatientsWithTemperatures();
        await fetchDataForPatient(config.DEFAULT_DEVICE_ID, null);
        try {
          const patientData = await api.getPatient(config.DEFAULT_DEVICE_ID);
          setPatient(patientData);
        } catch { }
      } catch (err) {
        console.error('Error loading initial data:', err);
      }
    };
    
    loadInitialData();
  }, [fetchDataForPatient, fetchAllPatientsWithTemperatures]);

  useEffect(() => {
    // Use slower polling as backup when WebSocket is not available
    const interval = setInterval(() => {
      const status = websocketService.getConnectionStatus();
      if (!status.isConnected) {
        fetchDataForPatient(currentDeviceId, currentPatientName);
      }
    }, config.REFRESH_INTERVAL);
    
    return () => clearInterval(interval);
  }, [currentDeviceId, currentPatientName, fetchDataForPatient]);

  const patientWithTemperature = React.useMemo(() => {
    if (!patient) return null;
    return {
      ...patient,
      new_temperature: temperatureComparison?.new_temperature ?? temperature,
      temperature: temperatureComparison?.temperature ?? null,
    };
  }, [patient, temperature, temperatureComparison]);

  const handleSelectPatient = async (selectedPatient) => {
    let deviceId = selectedPatient.device_id;
    if (!deviceId) {
      const matched = allPatients.find(p => p.id === selectedPatient.id);
      if (matched) deviceId = matched.device_id;
    }
    if (!deviceId) deviceId = config.DEFAULT_DEVICE_ID;
    
    setPatient(selectedPatient);
    setCurrentDeviceId(deviceId);
    setCurrentPatientName(selectedPatient.name);
    setShowPatients(false);
    setIsEditing(false);
    
    await fetchDataForPatient(deviceId, selectedPatient.name);
  };

  const handlePatientRefresh = () => {
    setPatient(null);
    setIsEditing(true);
  };

  const handlePatientSave = async (patientData) => {
    try {
      setLoading(true);
      const savedDeviceId = patientData.device_id || config.DEFAULT_DEVICE_ID;
      
      await api.registerPatient({ ...patientData, device_id: savedDeviceId });
      
      const patientsData = await api.fetchAllPatients();
      setAllPatients(patientsData || []);
      
      const updatedPatient = await api.getPatient(savedDeviceId);
      setPatient(updatedPatient);
      setCurrentDeviceId(savedDeviceId);
      setCurrentPatientName(updatedPatient.name);
      setIsEditing(false);
      
      await fetchDataForPatient(savedDeviceId, updatedPatient.name);
      
      setSnackbar({ open: true, message: 'Patient saved successfully', severity: 'success' });
    } catch (err) {
      console.error('Error saving patient:', err);
      setLoading(false);
      setSnackbar({ open: true, message: 'Failed to save patient', severity: 'error' });
    }
  };

  // Loading State
  if (loading && !patient) {
    return (
      <Box sx={{ 
        background: colors.backgroundDark, 
        minHeight: '100vh',
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <FuturisticBackground />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <Box sx={{ textAlign: 'center' }}>
            <CircularProgress 
              size={56} 
              sx={{ color: colors.primary }} 
            />
            <Typography sx={{ mt: spacing.sm, color: colors.textSecondary, fontWeight: 600, fontSize: '14px' }}>
              Initializing AI Medical Dashboard...
            </Typography>
          </Box>
        </motion.div>
      </Box>
    );
  }

  return (
    <Box sx={{ position: 'relative', minHeight: '100vh', pb: spacing.lg, overflow: 'hidden' }}>
      {/* Background */}
      <FuturisticBackground />

      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <AppBar 
          position="relative" 
          sx={{ 
            mb: spacing.sm,
            borderRadius: '0 0 24px 24px',
            border: `1px solid ${colors.glassBorder}`,
            borderTop: 'none',
            background: colors.primaryGradient,
            backdropFilter: 'blur(20px)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
          }}
        >
          <Toolbar sx={{ py: '16px', px: { xs: spacing.sm, md: spacing.md } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: spacing.sm, flexGrow: 1 }}>
              <motion.div
                whileHover={{ scale: 1.1 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                <Box sx={{ 
                  p: '10px', 
                  borderRadius: borderRadius.md, 
                  background: 'rgba(255, 255, 255, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: `0 0 24px ${colors.primary}`,
                }}>
                  <LocalHospital sx={{ fontSize: 26, color: '#fff' }} />
                </Box>
              </motion.div>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: '0.5px', color: '#fff', fontSize: '20px', fontFamily: typography.fontFamilyHeading }}>
                  AI Medical Temperature Monitor
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '11px' }}>
                    Premium Health Monitoring System
                  </Typography>
                  <Typography 
                    variant="caption" 
                    sx={{ 
                      color: colors.medicalGreen, 
                      fontSize: '11px',
                      fontFamily: typography.fontFamilyDigital,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                    }}
                  >
                    ● {history[0]?.timestamp ? new Date(history[0].timestamp).toLocaleString() : 'Offline'}
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Status indicators */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: spacing.md, mr: spacing.sm }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Wifi sx={{ color: isRealTimeConnected ? colors.medicalGreen : colors.warningOrange, fontSize: 18 }} />
                <Typography variant="body2" sx={{ opacity: 0.9, fontWeight: 500, color: '#fff', display: { xs: 'none', md: 'block' }, fontSize: '13px' }}>
                  {isRealTimeConnected ? 'Live' : 'Polling'}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Favorite sx={{ color: colors.criticalRed, fontSize: 18 }} />
                <Typography variant="body2" sx={{ opacity: 0.9, fontWeight: 500, color: '#fff', display: { xs: 'none', md: 'block' }, fontSize: '13px' }}>
                  Health System
                </Typography>
              </Box>
            </Box>

            <Chip 
              icon={<People sx={{ fontSize: 14 }} />}
              label={`${allPatients.length} Patients`} 
              size="small" 
              sx={{ 
                mr: '12px', 
                bgcolor: 'rgba(139, 92, 246, 0.3)', 
                color: '#c4b5fd',
                fontWeight: 700,
                fontSize: '12px',
                border: '1px solid rgba(139, 92, 246, 0.4)',
              }} 
            />

            <NotificationBell />

            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Button 
                variant="contained" 
                startIcon={<People />} 
                onClick={() => setShowPatients(!showPatients)}
                sx={{ 
                  ml: '8px',
                  borderRadius: borderRadius.md, 
                  textTransform: 'none', 
                  fontWeight: 700,
                  fontSize: '13px',
                  py: '8px',
                  px: '16px',
                  background: 'rgba(255, 255, 255, 0.95)',
                  color: colors.primary,
                }}
              >
                Patients
              </Button>
            </motion.div>
          </Toolbar>
        </AppBar>
      </motion.div>

      <Container maxWidth="xl" sx={{ px: { xs: spacing.sm, md: spacing.md }, py: spacing.sm, position: 'relative', zIndex: 1 }}>
        
        {/* Patient List View - Replaces main dashboard when active */}
        {showPatients ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <SectionTitle icon={<People />} color={colors.primary}>
              All Patients
            </SectionTitle>
            <Box sx={{ mb: spacing.md }}>
              <PatientList 
                patients={allPatients} 
                onSelectPatient={handleSelectPatient}
                onPatientsChange={fetchAllPatientsWithTemperatures}
              />
            </Box>
          </motion.div>
        ) : (
          <>
        {/* Quick Stats Row */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Grid container spacing={spacing.sm} sx={{ mb: spacing.sm }}>
            <Grid item xs={6} sm={3}>
              <StatCard
                value={allPatients.length}
                label="Total Patients"
                icon={<People />}
                color={colors.primary}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <StatCard
                value="98%"
                label="System Uptime"
                icon={<DeviceHub />}
                color={colors.medicalGreen}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <StatCard
                value="12"
                label="Active Devices"
                icon={<DeviceHub />}
                color={colors.cyberBlue}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <StatCard
                value="24"
                label="Alerts Today"
                icon={<Notifications />}
                color={colors.warningOrange}
              />
            </Grid>
          </Grid>
        </motion.div>

        {/* Section 1 - Patient Grid */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <SectionTitle icon={<People />} color={colors.secondary}>
            Multi-Patient Monitoring Grid
          </SectionTitle>
          <Box sx={{ mb: spacing.md }}>
            <PatientGrid 
              patients={patientsWithTemps} 
              onSelectPatient={handleSelectPatient}
              currentDeviceId={currentDeviceId}
            />
          </Box>
        </motion.div>

        {/* Section 2 - Temperature Monitor */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <SectionTitle icon={<Thermostat />} color={colors.criticalRed}>
            Live Temperature Monitor
          </SectionTitle>
          
          <Grid container spacing={spacing.sm} alignItems="stretch">
            <Grid item xs={12} sm={6} md={4}>
              <GlassCard 
                title="Current Temperature" 
                icon={<Thermostat />} 
                glowColor={colors.primary}
                cardStyle="ocean"
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', py: spacing.sm }}>
                  <TemperatureGauge temperature={temperature} size={220} />
                </Box>
              </GlassCard>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <TemperatureComparison comparison={temperatureComparison} />
            </Grid>

            <Grid item xs={12} sm={12} md={4}>
              <PatientCard 
                patient={patientWithTemperature} 
                onSave={handlePatientSave} 
                onRefresh={handlePatientRefresh} 
                isEditing={isEditing} 
                onEditChange={setIsEditing} 
              />
            </Grid>
          </Grid>
        </motion.div>

        {/* Section 3 - Device Monitoring */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <Box sx={{ mt: spacing.md }}>
            <SectionTitle icon={<DeviceHub />} color={colors.primary}>
              Device Monitoring & AI Insights
            </SectionTitle>
            
            <Grid container spacing={spacing.sm} alignItems="stretch">
              <Grid item xs={12} sm={6} md={3}>
                <DeviceStatus 
                  isConnected={isDeviceConnected} 
                  deviceId={currentDeviceId} 
                  lastSeen={history[0]?.timestamp} 
                />
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <AlertPanel temperature={temperature} history={history} />
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <AIStatusPanel />
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <ActivityFeed />
              </Grid>
            </Grid>
          </Box>
        </motion.div>

        {/* Section 4 - Analytics */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
          >
            <Box sx={{ mt: spacing.md, mb: spacing.md }}>
              <SectionTitle icon={<ShowChart />} color={colors.primary}>
                Medical Analytics Charts
              </SectionTitle>
              
              <LiveChart data={history} height={300} />
            </Box>
          </motion.div>
        </>
        )}

      </Container>

      {/* Snackbar */}
      <Snackbar 
        open={snackbar.open} 
        autoHideDuration={4000} 
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          severity={snackbar.severity} 
          sx={{ 
            borderRadius: borderRadius.sm,
            bgcolor: snackbar.severity === 'success' ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)',
            border: `1px solid ${snackbar.severity === 'success' ? colors.medicalGreen : colors.criticalRed}`,
            color: colors.textPrimary,
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Dashboard;
