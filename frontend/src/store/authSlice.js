import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    user: null,
    isAuth: false,
    permissions: null,
    role: null
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        login(state, action) {
            state.user = action.payload;
            state.isAuth = true;
            state.permissions = action.payload.permissions || null;
            state.role = action.payload.role || null;
        },
        logout(state) {
            state.user = null;
            state.isAuth = false;
            state.permissions = null;
            state.role = null;
        },
        setUser(state, action) {
            state.user = action.payload;
            state.isAuth = !!action.payload;
            state.permissions = action.payload?.permissions || null;
            state.role = action.payload?.role || null;
        }
    }
});

export const { login, logout, setUser } = authSlice.actions;
export default authSlice.reducer;
