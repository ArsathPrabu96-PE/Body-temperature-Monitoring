/**
 * API Service for communicating with the backend
 */

import config from '../config';

// Note: API_BASE_URL already includes /api suffix from config.js
const API_BASE_URL = config.API_BASE_URL;

/**
 * Fetch latest temperature reading
 */
export const fetchLatestTemperature = async (deviceId = null, patientName = null) => {
  const params = new URLSearchParams();
  if (deviceId) params.append('device_id', deviceId);
  if (patientName) params.append('patient_name', patientName);
  
  const url = `${API_BASE_URL}/temperature/latest?${params.toString()}`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch temperature');
  }
  return response.json();
};

/**
 * Fetch temperature history
 */
export const fetchTemperatureHistory = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  if (params.deviceId) queryParams.append('device_id', params.deviceId);
  if (params.patientId) queryParams.append('patient_id', params.patientId);
  if (params.patientName) queryParams.append('patient_name', params.patientName);
  if (params.limit) queryParams.append('limit', params.limit);
  if (params.offset) queryParams.append('offset', params.offset);
  
  const url = `${API_BASE_URL}/history?${queryParams.toString()}`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch history');
  }
  return response.json();
};

/**
 * Fetch all devices
 */
export const fetchDevices = async () => {
  const response = await fetch(`${API_BASE_URL}/devices`);
  if (!response.ok) {
    throw new Error('Failed to fetch devices');
  }
  return response.json();
};

/**
 * Register a patient
 */
export const registerPatient = async (patientData) => {
  const response = await fetch(`${API_BASE_URL}/patient`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(patientData),
  });
  
  if (!response.ok) {
    throw new Error('Failed to register patient');
  }
  return response.json();
};

/**
 * Submit temperature reading
 */
export const submitTemperature = async (temperatureData) => {
  const response = await fetch(`${API_BASE_URL}/temperature`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(temperatureData),
  });
  
  if (!response.ok) {
    throw new Error('Failed to submit temperature');
  }
  return response.json();
};

/**
 * Get patient by device ID
 */
export const getPatient = async (deviceId) => {
  const response = await fetch(`${API_BASE_URL}/patient/${deviceId}`);
  if (!response.ok) {
    throw new Error('Patient not found');
  }
  return response.json();
};

/**
 * Get all patients
 */
export const fetchAllPatients = async () => {
  const response = await fetch(`${API_BASE_URL}/patients`);
  if (!response.ok) {
    throw new Error('Failed to fetch patients');
  }
  return response.json();
};

/**
 * Delete a patient (soft-delete)
 */
export const deletePatient = async (patientId) => {
  const response = await fetch(`${API_BASE_URL}/patient/${patientId}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to delete patient');
  }
  return response.json();
};

/**
 * Get system stats
 */
export const fetchStats = async () => {
  const response = await fetch(`${API_BASE_URL}/stats`);
  if (!response.ok) {
    throw new Error('Failed to fetch stats');
  }
  return response.json();
};

/**
 * Fetch temperature comparison (previous vs latest reading)
 */
export const fetchTemperatureComparison = async (deviceId = null, patientName = null) => {
  const params = new URLSearchParams();
  if (deviceId) params.append('device_id', deviceId);
  if (patientName) params.append('patient_name', patientName);
  
  const url = `${API_BASE_URL}/temperature/comparison?${params.toString()}`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch temperature comparison');
  }
  return response.json();
};

const api = {
  fetchLatestTemperature,
  fetchTemperatureHistory,
  fetchDevices,
  registerPatient,
  submitTemperature,
  getPatient,
  fetchAllPatients,
  deletePatient,
  fetchStats,
  fetchTemperatureComparison,
};

export default api;
