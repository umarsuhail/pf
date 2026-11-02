// @serwist/turbopack/react ships without a "use client" directive, and its
// provider creates a React context — which the root layout, a Server
// Component, may not do. Re-exporting it from here draws the client boundary.
"use client";

export { SerwistProvider } from "@serwist/turbopack/react";
