import React, { useEffect } from "react";
import { Toaster } from "react-hot-toast";

export function PageShell({ children }) {
  useEffect(() => {
    if (typeof window !== "undefined") {
      import("preline/preline").then(() => {
        window.HSStaticMethods?.autoInit();
      });
    }
  }, []);

  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />
      {children}
    </>
  );
}
