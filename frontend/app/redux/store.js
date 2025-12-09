import {
    configureStore,
    combineReducers,
    createAsyncThunk,
} from "@reduxjs/toolkit";
import {
    persistStore,
    persistReducer,
    FLUSH,
    REHYDRATE,
    PAUSE,
    PERSIST,
    PURGE,
    REGISTER,
} from "redux-persist";
import storage from "redux-persist/lib/storage";
import socketReducer from './slices/socketSlice';

const appReducer = combineReducers({
    socket: socketReducer
});

const persistConfig = {
    key: "root",
    version: 1,
    storage,
    whitelist: ['sockets']
};

const rootReducer = (state, action) => {
    if (action.type === "RESET_STATE") {
        return appReducer(undefined, action);
    }
    return appReducer(state, action);
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
                ignoredPaths: ['socket.socket'],
            },
        }),
});

export let persistor = persistStore(store);

export const resetAllData = createAsyncThunk(
    "reset",
    function (_payload, thunkAPI) {
        thunkAPI.dispatch({ type: "RESET_STATE" });
        console.log("logged out and reset all data");
    }
);
