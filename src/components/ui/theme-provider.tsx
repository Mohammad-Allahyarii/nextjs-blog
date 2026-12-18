"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ComponentProps } from "react";

type ThemeProviderProps = ComponentProps<typeof NextThemesProvider>;

// A JSON script tag is not executed by the browser, so React renders it
// without the "script tag while rendering" warning on the client.
const CLIENT_SCRIPT_PROPS = { type: "application/json" };

/**
 * Wrapper around next-themes' ThemeProvider.
 *
 * next-themes injects an inline script during render to set the theme class
 * before the first paint, which stops the theme flash on reload. React 19
 * warns when a client component renders a script tag, so on the client the
 * tag type is changed to application/json. On the server the default type
 * stays, so the script still runs in the server HTML and prevents the flash.
 * The check must run in this client module: in the server RootLayout
 * `typeof window` is always undefined and the workaround would never apply.
 */
export default function ThemeProvider(props: ThemeProviderProps) {
  const scriptProps =
    typeof window === "undefined" ? undefined : CLIENT_SCRIPT_PROPS;

  return <NextThemesProvider {...props} scriptProps={scriptProps} />;
}
