import React, { useState } from 'react';
import {
    Container,
    AppBar,
    Toolbar,
    Typography,
    Button,
    Box,
    Fab
} from '@mui/material';
import { Add } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import TaskList from '../components/TaskList';
import TaskForm from '../components/TaskForm';
import { taskAPI } from '../services/api';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const [taskFormOpen, setTaskFormOpen] = useState(false);

    const handleCreateTask = async (taskData) => {
        try {
            await taskAPI.createTask(taskData);
            setTaskFormOpen(false);
            window.location.reload(); // Refresh task list
        } catch (err) {
            console.error('Failed to create task:', err);
        }
    };

    return (
        <>
            <AppBar position="static">
                <Toolbar>
                    <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                        Task Manager
                    </Typography>
                    <Typography variant="body1" sx={{ mr: 2 }}>
                        Welcome, {user?.name}
                    </Typography>
                    <Button color="inherit" onClick={logout}>
                        Logout
                    </Button>
                </Toolbar>
            </AppBar>

            <Container sx={{ mt: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                    <Typography variant="h4">
                        My Tasks
                    </Typography>
                </Box>

                <TaskList />
            </Container>

            <Fab
                color="primary"
                aria-label="add"
                sx={{
                    position: 'fixed',
                    bottom: 16,
                    right: 16
                }}
                onClick={() => setTaskFormOpen(true)}
            >
                <Add />
            </Fab>

            <TaskForm
                open={taskFormOpen}
                onClose={() => setTaskFormOpen(false)}
                onSubmit={handleCreateTask}
                title="Create New Task"
            />
        </>
    );
};

export default Dashboard;