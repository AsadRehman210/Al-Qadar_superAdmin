import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import Router from "./Router";
import { Provider } from "react-redux";
import { store, persistor } from "store";
import { PersistGate } from "redux-persist/integration/react";
import i18n from "i18next";
import { I18nextProvider } from "react-i18next";

import "global/i18n";
import { keepMinusSignInPlace } from "global/rtlNumbers";
import "react-toastify/dist/ReactToastify.css";
import "./index.css";

keepMinusSignInPlace();
createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <PersistGate loading={null} persistor={persistor}>
      <I18nextProvider i18n={i18n}>
        <BrowserRouter>
          <Router />
        </BrowserRouter>
      </I18nextProvider>
    </PersistGate>
  </Provider>,
);
