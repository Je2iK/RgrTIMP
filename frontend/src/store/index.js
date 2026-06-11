import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import incidentReducer from './incidentSlice';

const store = configureStore({
    reducer: {
        auth: authReducer,
        incidents: incidentReducer
    }
});

export default store;
