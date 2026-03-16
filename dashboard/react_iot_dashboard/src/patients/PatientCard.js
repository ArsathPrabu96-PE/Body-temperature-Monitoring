/**
 * Patient Card Component
 * Display and edit patient information with modern UI
 */

import React, { useState, useEffect } from 'react';
import config from '../config';
import * as api from '../services/api';
import { 
  Card, 
  CardContent, 
  Typography, 
  Box, 
  TextField, 
  Button,
  Avatar,
  IconButton,
  Divider,
  Chip
} from '@mui/material';
import { 
  Edit, 
  Save, 
  Cancel,
  Wc,
  Cake,
  Phone,
  LocationOn,
  Note,
  Add,
  Person,
  MedicalServices,
  DeviceHub,
  Thermostat,
  History
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const PatientCard = ({ patient, onSave, onRefresh, isEditing: externalIsEditing, onEditChange }) => {
  // Internal state for edit mode
  const [isEditing, setIsEditing] = useState(false);
  
  // Form data state
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    nationality: '',
    phone: '',
    address: '',
    medical_notes: '',
    device_id: '',
    temperature: '',
  });
  
  // Track if we're in add new patient mode (don't reset when parent fetches data)
  const [isAddingNew, setIsAddingNew] = useState(false);
  
  // Track if user manually clicked edit button (don't reset when parent fetches data)
  const [isUserEditing, setIsUserEditing] = useState(false);
  
  // State for taking temperature from device
  const [isTakingTemperature, setIsTakingTemperature] = useState(false);
  
  // Initialize formData and edit mode on mount
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    console.log('PatientCard mount - patient:', patient);
    
    if (patient && patient.name) {
      // Existing patient - populate form
      setFormData({
        name: patient.name || '',
        age: patient.age?.toString() || '',
        gender: patient.gender || '',
        nationality: patient.nationality || '',
        phone: patient.phone || '',
        address: patient.address || '',
        medical_notes: patient.medical_notes || '',
        device_id: patient.device_id || '',
      });
      // View mode for existing patient
      setIsEditing(false);
      setIsAddingNew(false);
    } else {
      // No patient - enable edit mode for adding new patient
      setFormData({
        name: '',
        age: '',
        gender: '',
        nationality: '',
        phone: '',
        address: '',
        medical_notes: '',
        device_id: config.DEFAULT_DEVICE_ID,
        temperature: '',
      });
      // Edit mode for new patient
      setIsEditing(true);
    }
  }, []); // Only run on mount
  // But don't reset if we're in add new patient mode or user is editing
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    // Skip if we're in add new patient mode - parent polling shouldn't override
    if (isAddingNew) {
      console.log('Skipping patient update - in add new mode');
      return;
    }
    
    // Skip if user manually clicked edit button - parent polling shouldn't override
    if (isUserEditing) {
      console.log('Skipping patient update - user is editing');
      return;
    }
    
    // Skip if we're adding temperature manually
    if (formData.temperature && !patient) {
      console.log('Skipping patient update - adding temperature manually');
      return;
    }
    
    console.log('Patient changed - patient:', patient);
    
    if (patient && patient.name) {
      // Existing patient - populate form
      setFormData({
        name: patient.name || '',
        age: patient.age?.toString() || '',
        gender: patient.gender || '',
        nationality: patient.nationality || '',
        phone: patient.phone || '',
        address: patient.address || '',
        medical_notes: patient.medical_notes || '',
        device_id: patient.device_id || '',
      });
      // View mode for existing patient
      setIsEditing(false);
    } else if (patient === null) {
      // Patient was removed - enable edit mode
      setFormData({
        name: '',
        age: '',
        gender: '',
        nationality: '',
        phone: '',
        address: '',
        medical_notes: '',
        device_id: config.DEFAULT_DEVICE_ID,
      });
      setIsEditing(true);
    }
  }, [patient]);
  
  // Handle form field changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handle phone number input - only allow numbers
  const handlePhoneChange = (e) => {
    const { value } = e.target;
    // Only keep numeric characters
    const numericValue = value.replace(/[^0-9]/g, '');
    setFormData(prev => ({ ...prev, phone: numericValue }));
  };

  const handleSave = () => {
    // Validate required fields
    if (!formData.name || formData.name.trim() === '') {
      alert('Please enter patient name');
      return;
    }
    if (!formData.age || formData.age === '') {
      alert('Please enter patient age');
      return;
    }
    if (!formData.gender || formData.gender === '') {
      alert('Please select gender');
      return;
    }
    if (!formData.device_id || formData.device_id.trim() === '') {
      alert('Please enter device ID');
      return;
    }
    
    // Convert age to number
    const patientData = {
      ...formData,
      age: parseInt(formData.age, 10),
    };
    
    // Exit edit mode and reset add new flag
    setIsEditing(false);
    setIsAddingNew(false);
    setIsUserEditing(false);
    onSave?.(patientData);
  };

  // Handle adding temperature manually (for testing without ESP32 device)
  const handleAddTemperature = async () => {
    if (!formData.temperature || formData.temperature === '') {
      alert('Please enter temperature');
      return;
    }
    
    const tempValue = parseFloat(formData.temperature);
    if (isNaN(tempValue) || tempValue < 30 || tempValue > 42) {
      alert('Temperature must be between 30 and 42 Celsius');
      return;
    }
    
    try {
      await api.submitTemperature({
        device_id: formData.device_id,
        temperature: tempValue,
        patient_name: formData.name,
        patient_age: formData.age ? parseInt(formData.age, 10) : undefined,
        patient_gender: formData.gender || undefined,
      });
      
      alert('Temperature added successfully!');
      setFormData(prev => ({ ...prev, temperature: '' }));
      
      // Trigger parent refresh
      if (onRefresh) onRefresh();
    } catch (error) {
      console.error('Error adding temperature:', error);
      alert('Failed to add temperature: ' + error.message);
    }
  };

  // Take temperature from ESP32 device
  const handleTakeFromDevice = async () => {
    // Since ESP32 web server is not available, we'll use manual entry
    // The user should press the button on ESP32 device to take temperature
    // Then the temperature will be fetched automatically from backend
    
    alert('Please take temperature using the physical button on the ESP32 device.\n\nThe temperature will be automatically fetched and saved to the patient record.');
    
    // Alternatively, prompt for manual entry
    const manualTemp = prompt('Or enter temperature manually:', '');
    if (manualTemp && manualTemp.trim() !== '') {
      const tempValue = parseFloat(manualTemp);
      if (!isNaN(tempValue) && tempValue >= 30 && tempValue <= 42) {
        setFormData(prev => ({ 
          ...prev, 
          temperature: tempValue.toString() 
        }));
        
        // Also submit the temperature to backend immediately
        try {
          await api.submitTemperature({
            device_id: formData.device_id,
            temperature: tempValue,
            patient_name: formData.name,
            patient_age: formData.age ? parseInt(formData.age, 10) : undefined,
            patient_gender: formData.gender || undefined,
          });
          
          alert(`Temperature saved: ${tempValue.toFixed(1)}°C`);
          
          // Trigger parent refresh
          if (onRefresh) onRefresh();
        } catch (error) {
          console.error('Error saving temperature:', error);
        }
      } else {
        alert('Please enter a valid temperature between 30 and 42°C');
      }
    }
  };

  const handleCancel = () => {
    console.log('handleCancel called');
    // Reset form to current patient data or empty
    if (patient && patient.name) {
      setFormData({
        name: patient.name || '',
        age: patient.age?.toString() || '',
        gender: patient.gender || '',
        nationality: patient.nationality || '',
        phone: patient.phone || '',
        address: patient.address || '',
        medical_notes: patient.medical_notes || '',
        device_id: patient.device_id || '',
      });
    } else {
      // Reset to empty for new patient
      setFormData({
        name: '',
        age: '',
        gender: '',
        nationality: '',
        phone: '',
        address: '',
        medical_notes: '',
        device_id: config.DEFAULT_DEVICE_ID,
      });
    }
    setIsEditing(false);
    setIsUserEditing(false);
  };

  // Handle add new patient button - completely internal handling
  const handleAddNew = () => {
    console.log('handleAddNew - setting up new patient');
    // Mark that we're adding a new patient (to prevent parent polling from overriding)
    setIsAddingNew(true);
    
    // Generate unique device ID for new patient
    const timestamp = Date.now();
    const newDeviceId = `ESP32_TEMP${String(timestamp).slice(-4)}`;
    console.log('New device ID:', newDeviceId);
    
    // Reset formData to empty with new unique device ID
    setFormData({
      name: '',
      age: '',
      gender: '',
      nationality: '',
      phone: '',
      address: '',
      medical_notes: '',
      device_id: newDeviceId,
      temperature: '',
    });
    // Enable edit mode for new patient
    setIsEditing(true);
    console.log('After handleAddNew - isEditing should be true, form should be empty');
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card sx={{ 
        height: '100%',
        background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95) 0%, rgba(15, 23, 42, 0.95) 100%)',
        backdropFilter: 'blur(20px)',
        borderRadius: 4,
        boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)',
        border: '1px solid rgba(99, 102, 241, 0.3)',
        overflow: 'visible',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative',
        '&:hover': {
          boxShadow: '0 20px 50px rgba(99, 102, 241, 0.35), inset 0 1px 0 rgba(255,255,255,0.15)',
          border: '1px solid rgba(99, 102, 241, 0.5)',
          transform: 'translateY(-4px)',
        },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          background: 'linear-gradient(90deg, #6366f1, #ec4899, #f59e0b)',
          borderRadius: '16px 16px 0 0',
        }
      }}>
        <Box sx={{ 
          background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%)',
          p: 2.5,
          borderRadius: '20px 20px 0 0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
          boxShadow: '0 8px 32px rgba(99, 102, 241, 0.4)',
          position: 'relative',
          zIndex: 1,
          overflow: 'visible',
          '&::after': {
            content: '""',
            position: 'absolute',
            top: '-50%',
            right: '-50%',
            width: '100%',
            height: '200%',
            background: 'linear-gradient(45deg, transparent, rgba(255,255,255,0.1), transparent)',
            transform: 'rotate(45deg)',
          }
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <MedicalServices sx={{ color: 'white' }} />
            <Typography variant="h6" sx={{ fontWeight: 600, color: 'white' }}>
              Patient Information
            </Typography>
          </Box>
          <Box>
            <IconButton 
              onClick={handleAddNew} 
              sx={{ 
                color: 'white', 
                zIndex: 10,
                position: 'relative',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
                cursor: 'pointer'
              }}
              title="Add New Patient"
            >
              <Add />
            </IconButton>
            {!isEditing && (
              <IconButton 
                onClick={() => {
                  console.log('Edit button clicked');
                  setIsUserEditing(true);
                  setIsEditing(true);
                }} 
                sx={{ 
                  color: 'white', 
                  zIndex: 10,
                  position: 'relative',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
                  cursor: 'pointer'
                }}
              >
                <Edit />
              </IconButton>
            )}
          </Box>
        </Box>

        <CardContent sx={{ pt: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Avatar
                sx={{
                  width: 100,
                  height: 100,
                  background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 50%, #f59e0b 100%)',
                  fontSize: '2.5rem',
                  fontWeight: 700,
                  boxShadow: '0 8px 24px rgba(99, 102, 241, 0.5), inset 0 2px 4px rgba(255,255,255,0.3)',
                  border: '3px solid rgba(255,255,255,0.2)',
                }}
              >
                {formData.name?.charAt(0)?.toUpperCase() || 'P'}
              </Avatar>
            </motion.div>
            <Box sx={{ ml: 2 }}>
              {isEditing ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <TextField
                    id="patient-name"
                    name="name"
                    value={formData.name || ''}
                    onChange={handleChange}
                    label="Patient Name"
                    size="small"
                    fullWidth
                    required
                    autoFocus
                    autoComplete="off"
                    sx={{ 
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        bgcolor: 'rgba(255,255,255,0.1)',
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#6366f1',
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#6366f1',
                          borderWidth: 2,
                        }
                      },
                      '& .MuiInputLabel-root.Mui-focused': {
                        color: '#6366f1',
                      }
                    }}
                  />
                </motion.div>
              ) : (
                <Typography 
                  variant="h4" 
                  sx={{ 
                    fontWeight: 700, 
                    color: '#f8fafc',
                    background: 'linear-gradient(135deg, #6366f1, #ec4899)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    textShadow: '0 2px 10px rgba(99, 102, 241, 0.3)',
                  }}
                >
                  {formData.name || 'No Patient Added'}
                </Typography>
              )}
              {!formData.name && (
                <Chip 
                  label="Click + to add patient" 
                  size="small" 
                  color="primary" 
                  variant="outlined"
                  sx={{ mt: 0.5, borderColor: 'rgba(255,255,255,0.3)', color: '#94a3b8' }}
                />
              )}
            </Box>
          </Box>

          <Divider sx={{ mb: 2 }} />

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {/* Device ID */}
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center',
              p: 1.5,
              borderRadius: 2,
              bgcolor: 'rgba(99, 102, 241, 0.1)',
              border: '1px solid rgba(99, 102, 241, 0.2)',
              transition: 'all 0.3s ease',
              '&:hover': {
                bgcolor: 'rgba(99, 102, 241, 0.15)',
                border: '1px solid rgba(99, 102, 241, 0.4)',
              }
            }}>
              <DeviceHub sx={{ mr: 2, color: '#818cf8', fontSize: 28 }} />
              {isEditing ? (
                <TextField
                  id="device-id"
                  name="device_id"
                  value={formData.device_id || ''}
                  onChange={handleChange}
                  label="Device ID"
                  size="small"
                  autoComplete="off"
                  sx={{ width: 180,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      bgcolor: 'rgba(255,255,255,0.05)'
                    }
                  }}
                />
              ) : (
                <Typography variant="body1" sx={{ color: '#f8fafc' }}>
                  <strong>Device ID:</strong> {formData.device_id || '-'}
                </Typography>
              )}
            </Box>

            {/* Age */}
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center',
              p: 1.5,
              borderRadius: 2,
              bgcolor: 'rgba(236, 72, 153, 0.1)',
              border: '1px solid rgba(236, 72, 153, 0.2)',
              transition: 'all 0.3s ease',
              '&:hover': {
                bgcolor: 'rgba(236, 72, 153, 0.15)',
                border: '1px solid rgba(236, 72, 153, 0.4)',
              }
            }}>
              <Cake sx={{ mr: 2, color: '#f472b6', fontSize: 28 }} />
              {isEditing ? (
                <TextField
                  id="patient-age"
                  name="age"
                  type="number"
                  value={formData.age || ''}
                  onChange={handleChange}
                  label="Age"
                  size="small"
                  autoComplete="off"
                  sx={{ width: 100,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      bgcolor: 'rgba(255,255,255,0.05)'
                    }
                  }}
                />
              ) : (
                <Typography variant="body1" sx={{ color: '#f8fafc' }}>
                  <strong>Age:</strong> {formData.age || '-'} years
                </Typography>
              )}
            </Box>

            {/* Gender */}
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center',
              p: 1.5,
              borderRadius: 2,
              bgcolor: 'rgba(245, 158, 11, 0.1)',
              border: '1px solid rgba(245, 158, 11, 0.2)',
              transition: 'all 0.3s ease',
              '&:hover': {
                bgcolor: 'rgba(245, 158, 11, 0.15)',
                border: '1px solid rgba(245, 158, 11, 0.4)',
              }
            }}>
              <Wc sx={{ mr: 2, color: '#fbbf24', fontSize: 28 }} />
              {isEditing ? (
                <TextField
                  id="patient-gender"
                  name="gender"
                  value={formData.gender || ''}
                  onChange={handleChange}
                  label="Gender"
                  size="small"
                  autoComplete="off"
                  sx={{ width: 150,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      bgcolor: 'rgba(255,255,255,0.05)'
                    }
                  }}
                  select
                  SelectProps={{ native: true }}
                >
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </TextField>
              ) : (
                <Typography variant="body1" sx={{ color: '#f8fafc' }}>
                  <strong>Gender:</strong> {formData.gender || '-'}
                </Typography>
              )}
            </Box>

            {/* Nationality */}
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center',
              p: 1.5,
              borderRadius: 2,
              bgcolor: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.2)',
              transition: 'all 0.3s ease',
              '&:hover': {
                bgcolor: 'rgba(16, 185, 129, 0.15)',
                border: '1px solid rgba(16, 185, 129, 0.4)',
              }
            }}>
              <Person sx={{ mr: 2, color: '#34d399', fontSize: 28 }} />
              {isEditing ? (
                <TextField
                  id="patient-nationality"
                  name="nationality"
                  value={formData.nationality || ''}
                  onChange={handleChange}
                  label="Nationality"
                  size="small"
                  autoComplete="off"
                  sx={{ width: 180,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      bgcolor: 'rgba(255,255,255,0.05)'
                    }
                  }}
                />
              ) : (
                <Typography variant="body1" sx={{ color: '#f8fafc' }}>
                  <strong>Nationality:</strong> {formData.nationality || '-'}
                </Typography>
              )}
            </Box>

            {/* Phone */}
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center',
              p: 1.5,
              borderRadius: 2,
              bgcolor: 'rgba(59, 130, 246, 0.1)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              transition: 'all 0.3s ease',
              '&:hover': {
                bgcolor: 'rgba(59, 130, 246, 0.15)',
                border: '1px solid rgba(59, 130, 246, 0.4)',
              }
            }}>
              <Phone sx={{ mr: 2, color: '#60a5fa', fontSize: 28 }} />
              {isEditing ? (
                <TextField
                  id="patient-phone"
                  name="phone"
                  value={formData.phone || ''}
                  onChange={handlePhoneChange}
                  label="Phone Number"
                  size="small"
                  autoComplete="off"
                  inputProps={{ inputMode: 'numeric' }}
                  sx={{ width: 180,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      bgcolor: 'rgba(255,255,255,0.05)'
                    }
                  }}
                />
              ) : (
                <Typography variant="body1" sx={{ color: '#f8fafc' }}>
                  <strong>Phone:</strong> {formData.phone || '-'}
                </Typography>
              )}
            </Box>

            {/* Address */}
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'flex-start',
              p: 1.5,
              borderRadius: 2,
              bgcolor: 'rgba(139, 92, 246, 0.1)',
              border: '1px solid rgba(139, 92, 246, 0.2)',
              transition: 'all 0.3s ease',
              '&:hover': {
                bgcolor: 'rgba(139, 92, 246, 0.15)',
                border: '1px solid rgba(139, 92, 246, 0.4)',
              }
            }}>
              <LocationOn sx={{ mr: 2, mt: 1, color: '#a78bfa', fontSize: 28 }} />
              {isEditing ? (
                <TextField
                  id="patient-address"
                  name="address"
                  value={formData.address || ''}
                  onChange={handleChange}
                  label="Address"
                  size="small"
                  fullWidth
                  multiline
                  rows={2}
                  autoComplete="off"
                  sx={{ 
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      bgcolor: 'rgba(255,255,255,0.05)'
                    }
                  }}
                />
              ) : (
                <Typography variant="body1" sx={{ color: '#f8fafc', flex: 1 }}>
                  <strong>Address:</strong> {formData.address || '-'}
                </Typography>
              )}
            </Box>

            {/* Medical Notes */}
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'flex-start',
              p: 1.5,
              borderRadius: 2,
              bgcolor: 'rgba(244, 63, 94, 0.1)',
              border: '1px solid rgba(244, 63, 94, 0.2)',
              transition: 'all 0.3s ease',
              '&:hover': {
                bgcolor: 'rgba(244, 63, 94, 0.15)',
                border: '1px solid rgba(244, 63, 94, 0.4)',
              }
            }}>
              <Note sx={{ mr: 2, mt: 1, color: '#fb7185', fontSize: 28 }} />
              {isEditing ? (
                <TextField
                  id="patient-notes"
                  name="medical_notes"
                  value={formData.medical_notes || ''}
                  onChange={handleChange}
                  label="Medical Notes"
                  size="small"
                  fullWidth
                  multiline
                  rows={3}
                  autoComplete="off"
                  sx={{ 
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      bgcolor: 'rgba(255,255,255,0.05)'
                    }
                  }}
                />
              ) : (
                <Typography variant="body1" sx={{ color: '#f8fafc', flex: 1 }}>
                  <strong>Medical Notes:</strong> {formData.medical_notes || '-'}
                </Typography>
              )}
            </Box>
            
            {/* Temperature Section */}
            <Box sx={{ 
              mt: 2, 
              p: 2, 
              borderRadius: 2, 
              background: patient?.new_temperature >= 38 ? 'rgba(244, 67, 54, 0.2)' : 
                         patient?.new_temperature >= 37.5 ? 'rgba(255, 152, 0, 0.2)' : 
                         'rgba(76, 175, 80, 0.2)',
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 1, fontWeight: 600 }}>
                Temperature Readings
              </Typography>
              
              {/* Manual Temperature Entry - for testing without ESP32 */}
              <Box sx={{ mb: 2, display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                <TextField
                  id="temperature-input"
                  name="temperature"
                  type="number"
                  value={formData.temperature || ''}
                  onChange={handleChange}
                  label="Add Temperature"
                  size="small"
                  placeholder="36.5"
                  inputProps={{ step: 0.1, min: 30, max: 42 }}
                  sx={{ 
                    width: 120,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      bgcolor: 'rgba(255,255,255,0.05)'
                    }
                  }}
                />
                <Typography variant="body2" sx={{ color: '#94a3b8' }}>°C</Typography>
                <Button
                  variant="contained"
                  size="small"
                  onClick={handleAddTemperature}
                  sx={{ 
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 500,
                    background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                  }}
                >
                  Add
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={handleTakeFromDevice}
                  disabled={isTakingTemperature}
                  startIcon={isTakingTemperature ? null : <Thermostat />}
                  sx={{ 
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 500,
                    borderColor: '#4caf50',
                    color: '#4caf50',
                    '&:hover': {
                      borderColor: '#66bb6a',
                      bgcolor: 'rgba(76, 175, 80, 0.1)',
                    },
                    '&:disabled': {
                      borderColor: '#666',
                      color: '#666',
                    }
                  }}
                >
                  {isTakingTemperature ? 'Taking...' : 'Take from Device'}
                </Button>
              </Box>
              
              {/* Current Temperature */}
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Thermostat sx={{ mr: 2, color: patient?.new_temperature >= 38 ? '#f44336' : patient?.new_temperature >= 37.5 ? '#ff9800' : '#4caf50' }} />
                <Typography variant="body1" sx={{ color: '#f8fafc' }}>
                  <strong>Current:</strong> 
                  <span style={{ 
                    color: patient?.new_temperature >= 38 ? '#f44336' : patient?.new_temperature >= 37.5 ? '#ff9800' : '#4caf50',
                    fontWeight: 700,
                    fontSize: '1.1em',
                    marginLeft: '8px'
                  }}>
                    {patient?.new_temperature ? `${patient.new_temperature.toFixed(1)}°C` : '--.-°C'}
                  </span>
                </Typography>
              </Box>
              
              {/* Previous Temperature */}
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <History sx={{ mr: 2, color: '#94a3b8' }} />
                <Typography variant="body1" sx={{ color: '#f8fafc' }}>
                  <strong>Previous:</strong> 
                  <span style={{ color: '#94a3b8', marginLeft: '8px' }}>
                    {patient?.temperature ? `${patient.temperature.toFixed(1)}°C` : '--.-°C'}
                  </span>
                </Typography>
              </Box>
              
              {/* Temperature Difference */}
              {patient?.temperature && patient?.new_temperature && (
                <Box sx={{ mt: 1, ml: 4 }}>
                  <Typography variant="body2" sx={{ 
                    color: (patient.new_temperature - patient.temperature) > 0 ? '#f44336' : 
                           (patient.new_temperature - patient.temperature) < 0 ? '#2196f3' : '#4caf50'
                  }}>
                    Difference: {(patient.new_temperature - patient.temperature) > 0 ? '+' : ''}
                    {(patient.new_temperature - patient.temperature).toFixed(2)}°C
                    {((patient.new_temperature - patient.temperature) > 0.1) ? ' (Increased)' : 
                     ((patient.new_temperature - patient.temperature) < -0.1) ? ' (Decreased)' : 
                     ' (Stable)'}
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>

          {isEditing && (
            <Box sx={{ display: 'flex', gap: 1, mt: 3, justifyContent: 'flex-end' }}>
              <Button
                startIcon={<Cancel />}
                onClick={handleCancel}
                color="inherit"
                sx={{ 
                  borderRadius: 2,
                  textTransform: 'none',
                  fontWeight: 500
                }}
              >
                Cancel
              </Button>
              <Button
                startIcon={<Save />}
                onClick={handleSave}
                variant="contained"
                sx={{ 
                  borderRadius: 2,
                  textTransform: 'none',
                  fontWeight: 500,
                  background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                  boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)'
                }}
              >
                Save Patient
              </Button>
            </Box>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default PatientCard;
