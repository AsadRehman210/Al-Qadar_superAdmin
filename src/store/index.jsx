import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";
import { encryptTransform } from "redux-persist-transform-encrypt";
import { STORE_KEY } from "global/config";

import authSlice from "./slices/authSlice";
import uniqueSlice from "./slices/uniqueSlice";
import headerSlice from "./slices/headerSlice";
import employeeSlice from "./slices/employeeSlice";
import departmentSlice from "./slices/departmentSlice";
import designationSlice from "./slices/designationSlice";
import salarySlice from "./slices/salarySlice";
import adminSlice from "./slices/adminSlice";
import merchantSlice from "./slices/merchantSlice";
import roleSlice from "./slices/roleSlice";
import erpUserSlice from "./slices/userSlice";

const encryptor = encryptTransform({
  secretKey: STORE_KEY,
  onError: function (error) {
    console.error("Encryption error:", error);
  },
});

const persistConfig = {
  key: "root",
  storage,
  whitelist: ["unique"],
  transforms: [encryptor],
};

const rootReducer = combineReducers({
  auth: authSlice,
  unique: uniqueSlice,
  header: headerSlice,
  employee: employeeSlice,
  department: departmentSlice,
  designation: designationSlice,
  salary: salarySlice,
  admin: adminSlice,
  merchant: merchantSlice,
  role: roleSlice,
  erpUser: erpUserSlice,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

const persistor = persistStore(store);

export { store, persistor };
