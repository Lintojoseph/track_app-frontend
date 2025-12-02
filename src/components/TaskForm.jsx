import React, { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    MenuItem,
    Alert,
    Box
} from '@mui/material';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';

const TaskForm = ({ open, onClose, onSubmit, initialData, title = "Create Task" }) => {
    const { register, handleSubmit, formState: { errors }, reset } = useForm({
        defaultValues: initialData ? {
            ...initialData,
            dueDate: format(new Date(initialData.dueDate), 'yyyy-MM-dd')
        } : {}
    });
    
    const [error, setError] = useState('');
    const [attachment, setAttachment] = useState(null);

    const handleFormSubmit = (data) => {
        const formData = new FormData();
        
        // Append all fields to formData
        Object.keys(data).forEach(key => {
            if (data[key] !== null && data[key] !== undefined) {
                formData.append(key, data[key]);
            }
        });
        
        // Append file if exists
        if (attachment) {
            formData.append('attachment', attachment);
        }

        onSubmit(formData);
        reset();
        setAttachment(null);
        onClose();
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'application/pdf'];
            if (!validTypes.includes(file.type)) {
                setError('Only images and PDFs are allowed');
                return;
            }
            
            // Validate file size (5MB)
            if (file.size > 5 * 1024 * 1024) {
                setError('File size must be less than 5MB');
                return;
            }
            
            setAttachment(file);
            setError('');
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>{title}</DialogTitle>
            <form onSubmit={handleSubmit(handleFormSubmit)}>
                <DialogContent>
                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                    
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Title"
                        type="text"
                        fullWidth
                        {...register('title', { required: 'Title is required' })}
                        error={!!errors.title}
                        helperText={errors.title?.message}
                        sx={{ mb: 2 }}
                    />
                    
                    <TextField
                        margin="dense"
                        label="Description"
                        type="text"
                        fullWidth
                        multiline
                        rows={3}
                        {...register('description')}
                        sx={{ mb: 2 }}
                    />
                    
                    <TextField
                        margin="dense"
                        label="Status"
                        select
                        fullWidth
                        {...register('status')}
                        defaultValue={initialData?.status || 'todo'}
                        sx={{ mb: 2 }}
                    >
                        <MenuItem value="todo">To Do</MenuItem>
                        <MenuItem value="in-progress">In Progress</MenuItem>
                        <MenuItem value="completed">Completed</MenuItem>
                        <MenuItem value="overdue">Overdue</MenuItem>
                    </TextField>
                    
                    <TextField
                        margin="dense"
                        label="Due Date"
                        type="date"
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                        {...register('dueDate', { required: 'Due date is required' })}
                        error={!!errors.dueDate}
                        helperText={errors.dueDate?.message}
                        sx={{ mb: 2 }}
                    />
                    
                    <Box sx={{ mb: 2 }}>
                        <Button
                            variant="outlined"
                            component="label"
                            fullWidth
                        >
                            Upload Attachment
                            <input
                                type="file"
                                hidden
                                onChange={handleFileChange}
                                accept=".jpg,.jpeg,.png,.gif,.pdf"
                            />
                        </Button>
                        {attachment && (
                            <Box sx={{ mt: 1 }}>
                                Selected: {attachment.name}
                            </Box>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="contained">
                        {initialData ? 'Update' : 'Create'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default TaskForm;