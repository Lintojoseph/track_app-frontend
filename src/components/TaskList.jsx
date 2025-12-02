import React, { useState, useEffect } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Chip,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    MenuItem,
    Alert
} from '@mui/material';
import { Delete, Edit, AttachFile } from '@mui/icons-material';
import { format } from 'date-fns';
import { taskAPI } from '../services/api';
import TaskForm from './TaskForm';

const TaskList = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deleteDialog, setDeleteDialog] = useState(null);
    const [editDialog, setEditDialog] = useState(null);

    const fetchTasks = async () => {
        try {
            setLoading(true);
            const response = await taskAPI.getTasks();
            setTasks(response.data);
            setError('');
        } catch (err) {
            setError('Failed to fetch tasks');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    // const handleDelete = async () => {
    //     try {
    //         await taskAPI.deleteTask(deleteDialog.id);
    //         setTasks(tasks.filter(task => task._id !== deleteDialog.id));
    //         setDeleteDialog(null);
    //     } catch (err) {
    //         console.error('Failed to delete task:', err);
    //     }
    // };
    const handleDelete = async () => {
     if (!deleteDialog || !deleteDialog._id) return;
     try {
         await taskAPI.deleteTask(deleteDialog._id);
         setTasks(tasks.filter(task => task._id !== deleteDialog._id));
         setDeleteDialog(null);
     } catch (err) {
         console.error('Failed to delete task:', err);
     }
 };

    const handleEdit = async (taskData) => {
        try {
            const response = await taskAPI.updateTask(editDialog._id, taskData);
            setTasks(tasks.map(task => 
                task._id === editDialog._id ? response.data : task
            ));
            setEditDialog(null);
        } catch (err) {
            console.error('Failed to update task:', err);
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            'todo': 'default',
            'in-progress': 'primary',
            'completed': 'success',
            'overdue': 'error'
        };
        return colors[status] || 'default';
    };

    const formatDate = (date) => {
        return format(new Date(date), 'MMM dd, yyyy');
    };

    if (loading) return <div>Loading tasks...</div>;

    return (
        <>
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Title</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Due Date</TableCell>
                            <TableCell>Attachment</TableCell>
                            <TableCell>Created</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {tasks.map((task) => (
                            <TableRow 
                                key={task._id}
                                sx={{ 
                                    backgroundColor: task.status === 'overdue' ? '#ffebee' : 'inherit'
                                }}
                            >
                                <TableCell>{task.title}</TableCell>
                                <TableCell>
                                    <Chip 
                                        label={task.status}
                                        color={getStatusColor(task.status)}
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>{formatDate(task.dueDate)}</TableCell>
                                <TableCell>
                                    {task.attachment && (
                                        <a 
                                            href={`http://localhost:5000/${task.attachment}`} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                        >
                                            <AttachFile />
                                        </a>
                                    )}
                                </TableCell>
                                <TableCell>{formatDate(task.createdAt)}</TableCell>
                                <TableCell>
                                    <IconButton 
                                        onClick={() => setEditDialog(task)}
                                        size="small"
                                    >
                                        <Edit />
                                    </IconButton>
                                    <IconButton 
                                        onClick={() => setDeleteDialog(task)}
                                        size="small"
                                        color="error"
                                    >
                                        <Delete />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Delete Confirmation Dialog */}
            <Dialog open={!!deleteDialog} onClose={() => setDeleteDialog(null)}>
                <DialogTitle>Delete Task</DialogTitle>
                <DialogContent>
                    Are you sure you want to delete "{deleteDialog?.title}"?
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialog(null)}>Cancel</Button>
                    <Button onClick={handleDelete} color="error">Delete</Button>
                </DialogActions>
            </Dialog>

            {/* Edit Dialog */}
            {editDialog && (
                <TaskForm
                    open={!!editDialog}
                    onClose={() => setEditDialog(null)}
                    onSubmit={handleEdit}
                    initialData={editDialog}
                    title="Edit Task"
                />
            )}
        </>
    );
};

export default TaskList;