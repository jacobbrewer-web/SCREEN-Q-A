import { useState } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import Admin from "@/pages/admin";
import NotFound from "@/pages/not-found";
import { BootScreen } from "@/components/boot-screen";
import { WelcomeModal } from "@/components/welcome-modal";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/admin" component={Admin} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [booted, setBooted] = useState(() => sessionStorage.getItem("booted") === "1");
  const [showWelcome, setShowWelcome] = useState(false);

  const handleBootDone = () => {
    sessionStorage.setItem("booted", "1");
    setBooted(true);
    setShowWelcome(true);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        {!booted && <BootScreen onDone={handleBootDone} />}
        <div style={{ opacity: booted ? 1 : 0, transition: "opacity 0.4s ease" }}>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
        </div>
        <WelcomeModal open={showWelcome} onClose={() => setShowWelcome(false)} />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
