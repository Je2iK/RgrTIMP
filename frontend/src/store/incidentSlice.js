import { createSlice } from '@reduxjs/toolkit';

const incidentSlice = createSlice({
    name: 'incidents',
    initialState: {
        list: []
    },
    reducers: {
        setIncidents(state, action) {
            state.list = action.payload;
        },
        addIncident(state, action) {
            state.list.unshift(action.payload);
        },
        removeIncident(state, action) {
            state.list = state.list.filter(i => i.id !== action.payload);
        }
    }
});

export const { setIncidents, addIncident, removeIncident } = incidentSlice.actions;
export default incidentSlice.reducer;
