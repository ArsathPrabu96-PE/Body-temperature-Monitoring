/**
 * Patient List Component
 * Displays a list of all registered patients with delete functionality
 */

import React, { useState } from 'react';
import { Box, Typography, Card, CardContent, Grid, Avatar, Chip, IconButton, Snackbar, Alert } from '@mui/material';
import { Person, Cake, Phone, LocationOn, Delete, Thermostat, Refresh } from '@mui/icons-material';
import { motion } from 'framer-motion';
import DeleteConfirmDialog from '../components/DeleteConfirmDialog';
import { deletePatient } from '../services/api';

const PatientList = ({ patients = [], onSelectPatient, onPatientsChange, isAdmin = true }) => {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleDeleteClick = (e, patient) => {
    e.stopPropagation();
    setSelectedPatient(patient);
    setDeleteDialogOpen(true);
    setDeleteError(null);
    setDeleteSuccess(false);
  };

  const handleConfirmDelete = async () => {
    if (!selectedPatient) return;
    
    setIsDeleting(true);
    setDeleteError(null);
    
    try {
      await deletePatient(selectedPatient.id);
      setDeleteSuccess(true);
      setSnackbar({
        open: true,
        message: `Patient "${selectedPatient.name}" has been archived successfully`,
        severity: 'success'
      });
      // Notify parent to refresh the patient list
      if (onPatientsChange) {
        onPatientsChange();
      }
    } catch (error) {
      setDeleteError(error.message || 'Failed to archive patient');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCloseDialog = () => {
    setDeleteDialogOpen(false);
    setSelectedPatient(null);
    setDeleteError(null);
    setDeleteSuccess(false);
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    if (onPatientsChange) {
      onPatientsChange();
    }
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  if (patients.length === 0) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="body1" color="text.secondary">
          No patients registered yet
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <Grid container spacing={2}>
        {patients.map((patient, index) => (
          <Grid item xs={12} sm={6} md={4} key={patient.id || index}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card 
                sx={{ 
                  height: '100%',
                  cursor: 'pointer',
                  background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.9) 100%)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(99, 102, 241, 0.2)',
                  borderRadius: 3,
                  transition: 'all 0.3s ease',
                  '&:hover': { 
                    boxShadow: '0 12px 40px rgba(99, 102, 241, 0.3)',
                    border: '1px solid rgba(99, 102, 241, 0.4)',
                    transform: 'scale(1.02)'
                  }
                }}
                onClick={() => onSelectPatient && onSelectPatient(patient)}
              >
                <CardContent>
                  {/* Header with Avatar and Actions */}
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Avatar
                        sx={{
                          width: 50,
                          height: 50,
                          background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                          mr: 2,
                          boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)'
                        }}
                      >
                        {patient.name?.charAt(0)?.toUpperCase() || 'P'}
                      </Avatar>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 600, color: '#f8fafc' }}>
                          {patient.name}
                        </Typography>
                        <Chip 
                          label={patient.gender || 'Unknown'} 
                          size="small" 
                          color="primary" 
                          variant="outlined"
                          sx={{ borderColor: 'rgba(99, 102, 241, 0.5)', color: '#94a3b8' }}
                        />
                      </Box>
                    </Box>
                    
                    {/* Delete Button - Only visible to admin users */}
                    {isAdmin && (
                      <IconButton
                        onClick={(e) => handleDeleteClick(e, patient)}
                        sx={{
                          color: '#fca5a5',
                          bgcolor: 'rgba(239, 68, 68, 0.1)',
                          '&:hover': {
                            bgcolor: 'rgba(239, 68, 68, 0.2)',
                            color: '#ef4444'
                          },
                          transition: 'all 0.2s ease',
                          ml: 1
                        }}
                        title="Archive Patient"
                      >
                        <Delete />
                      </IconButton>
                    )}
                  </Box>

                  {/* Patient Details */}
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {/* Temperature Display */}
                    {(patient.new_temperature != null) || (patient.temperature != null) ? (
                      <Box sx={{ 
                        display: 'flex', 
                        alignItems: 'center',
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: 'rgba(99, 102, 241, 0.15)',
                        border: '1px solid rgba(99, 102, 241, 0.3)',
                        mb: 1
                      }}>
                        <Thermostat sx={{ mr: 1, color: '#818cf8', fontSize: 24 }} />
                        <Box>
                          <Typography variant="body2" sx={{ color: '#f8fafc', fontWeight: 600 }}>
                            {patient.new_temperature != null ? `${patient.new_temperature}°C` : patient.temperature != null ? `${patient.temperature}°C` : 'N/A'}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                            Current Temp
                          </Typography>
                        </Box>
                      </Box>
                    ) : null}
                    
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Cake sx={{ mr: 1, color: '#818cf8', fontSize: 20 }} />
                      <Typography variant="body2" sx={{ color: '#f8fafc' }}>
                        {patient.age || '-'} years
                      </Typography>
                    </Box>
                    
                    {patient.nationality && (
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Person sx={{ mr: 1, color: '#818cf8', fontSize: 20 }} />
                        <Typography variant="body2" sx={{ color: '#f8fafc' }}>
                          {patient.nationality}
                        </Typography>
                      </Box>
                    )}
                    
                    {patient.phone && (
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Phone sx={{ mr: 1, color: '#818cf8', fontSize: 20 }} />
                        <Typography variant="body2" sx={{ color: '#f8fafc' }}>
                          {patient.phone}
                        </Typography>
                      </Box>
                    )}
                    
                    {patient.address && (
                      <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                        <LocationOn sx={{ mr: 1, color: '#818cf8', fontSize: 20 }} />
                        <Typography variant="body2" sx={{ color: '#f8fafc' }}>
                          {patient.address}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        patientName={selectedPatient?.name || ''}
        onConfirm={handleConfirmDelete}
        onCancel={handleCloseDialog}
        isDeleting={isDeleting}
        error={deleteError}
        success={deleteSuccess}
      />

      {/* Success/Error Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          sx={{ 
            width: '100%',
            bgcolor: snackbar.severity === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            border: `1px solid ${snackbar.severity === 'success' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
            color: snackbar.severity === 'success' ? '#86efac' : '#fca5a5'
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default PatientList;
