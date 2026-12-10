import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    user: null,
    userType: null,
    isAuthenticated: false,
    loading: false,
    error: null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,

    reducers: {
        loginSuccess: (state, action) => {
            state.user = action.payload.user;
            state.userType = action.payload.userType;
            state.isAuthenticated = true;
            state.loading = false;
            state.error = null;
        },

        logout: (state) => {
            state.user = null;
            state.userType = null;
            state.isAuthenticated = false;
            state.loading = false;
            state.error = null;
        },
    },
});

export const {
    loginSuccess,
    logout,
} = authSlice.actions;

export default authSlice.reducer;