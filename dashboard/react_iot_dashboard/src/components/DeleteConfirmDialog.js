/**
 * Delete Confirmation Dialog Component
 * Displays a confirmation dialog before deleting a patient record
 */

import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress
} from '@mui/material';
import { Warning, CheckCircle, Cancel } from '@mui/icons-material';

const DeleteConfirmDialog = ({
  open,
  patientName,
  onConfirm,
  onCancel,
  isDeleting = false,
  error = null,
  success = false
}) => {
  return (
    <Dialog
      open={open}
      onClose={!isDeleting ? onCancel : undefined}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95) 0%, rgba(15, 23, 42, 0.95) 100%)',
          backdropFilter: 'blur(10px)',
          borderRadius: 3,
          border: '1px solid rgba(239, 68, 68, 0.3)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)'
        }
      }}
    >
      <DialogTitle sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: 1,
        borderBottom: '1px solid rgba(239, 68, 68, 0.2)'
      }}>
        <Warning sx={{ color: '#ef4444', fontSize: 28 }} />
        <Typography variant="h6" sx={{ fontWeight: 600, color: '#f8fafc' }}>
          Confirm Patient Deletion
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ py: 3 }}>
        {success ? (
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <CheckCircle sx={{ fontSize: 64, color: '#22c55e', mb: 2 }} />
            <Typography variant="h6" sx={{ color: '#22c55e', mb: 1 }}>
              Patient Archived Successfully
            </Typography>
            <Typography variant="body2" sx={{ color: '#94a3b8' }}>
              The patient record has been archived and retained for data retention purposes.
            </Typography>
          </Box>
        ) : error ? (
          <Alert 
            severity="error" 
            sx={{ 
              bgcolor: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#fca5a5'
            }}
          >
            {error}
          </Alert>
        ) : (
          <>
            <Typography variant="body1" sx={{ color: '#f8fafc', mb: 2 }}>
              Are you sure you want to archive the patient record for:
            </Typography>
            <Box sx={{ 
              p: 2, 
              bgcolor: 'rgba(239, 68, 68, 0.1)', 
              borderRadius: 2,
              border: '1px solid rgba(239, 68, 68, 0.3)',
              mb: 2
            }}>
              <Typography variant="h6" sx={{ color: '#fca5a5', fontWeight: 600 }}>
                {patientName}
              </Typography>
            </Box>
            <Alert 
              severity="warning" 
              icon={false}
              sx={{ 
                bgcolor: 'rgba(245, 158, 11, 0.1)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                color: '#fbbf24'
              }}
            >
              This action will archive the patient record. The data will be retained 
              in the system for compliance and data retention requirements but will 
              no longer appear in the active patient list.
            </Alert>
          </>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        {success ? (
          <Button
            onClick={onCancel}
            variant="contained"
            fullWidth
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 500,
              background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
              boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)'
            }}
          >
            Close
          </Button>
        ) : (
          <>
            <Button
              onClick={onCancel}
              disabled={isDeleting}
              startIcon={<Cancel />}
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 500,
                color: '#94a3b8'
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={onConfirm}
              disabled={isDeleting}
              variant="contained"
              color="error"
              startIcon={isDeleting ? <CircularProgress size={20} color="inherit" /> : null}
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 500,
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                boxShadow: '0 4px 14px rgba(239, 68, 68, 0.4)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)'
                },
                '&:disabled': {
                  background: 'rgba(239, 68, 68, 0.5)'
                }
              }}
            >
              {isDeleting ? 'Archiving...' : 'Archive Patient'}
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default DeleteConfirmDialog;
