import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";
import { encryptTransform } from "redux-persist-transform-encrypt";
import { STORE_KEY } from "global/config";

import authSlice from "./slices/authSlice";
import uniqueSlice from "./slices/uniqueSlice";
import headerSlice from "./slices/headerSlice";
import adminSlice from "./slices/adminSlice";
import merchantSlice from "./slices/merchantSlice";
import roleSlice from "./slices/roleSlice";
import erpUserSlice from "./slices/userSlice";
import financeSlice from "./slices/financeSlice";

const encryptor = encryptTransform({
  secretKey: STORE_KEY,
  onError: function (error) {
    console.error("Encryption error:", error);
  },
});

// Nothing but the login token is kept in the browser (so a refresh doesn't
// sign the user out). Profile, permissions and every list come from the API
// each time — they are never read back from storage.
const authPersistConfig = {
  key: "auth",
  storage,
  whitelist: ["token"],
  transforms: [encryptor],
};

// Older versions saved the whole 'unique' slice under "persist:root". Drop it.
try {
  localStorage.removeItem("persist:root");
} catch {
  // storage unavailable — nothing to clean up
}

const rootReducer = combineReducers({
  auth: authSlice,
  unique: persistReducer(authPersistConfig, uniqueSlice),
  header: headerSlice,
  admin: adminSlice,
  merchant: merchantSlice,
  role: roleSlice,
  erpUser: erpUserSlice,
  finance: financeSlice,
});

const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

const persistor = persistStore(store);

export { store, persistor };
