import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import PanelDashboard from "./pages/PanelDashboard";
import PanelDevices from "./pages/PanelDevices";
import PanelStreams from "./pages/PanelStreams";
import PanelDNS from "./pages/PanelDNS";
import PanelCustomization from "./pages/PanelCustomization";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/panel"} component={PanelDashboard} />
      <Route path={"/panel/devices"} component={PanelDevices} />
      <Route path={"/panel/streams"} component={PanelStreams} />
      <Route path={"/panel/dns"} component={PanelDNS} />
      <Route path={"/panel/customization"} component={PanelCustomization} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
