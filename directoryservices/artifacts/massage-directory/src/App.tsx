import { Switch, Route, Router as WouterRouter } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/app-layout";
import { DataProvider } from "@/hooks/use-data";

import Home from "@/pages/home";
import Melbourne from "@/pages/melbourne";
import Sydney from "@/pages/sydney";
import Services from "@/pages/services";
import Directory from "@/pages/directory";
import Featured from "@/pages/featured";
import Advertise from "@/pages/advertise";
import Submit from "@/pages/submit";
import About from "@/pages/about";
import Contact from "@/pages/contact";
import FAQ from "@/pages/faq";
import Affiliate from "@/pages/affiliate";
import Privacy from "@/pages/privacy";
import SuburbPage from "@/pages/suburb";
import ArticlePage from "@/pages/article";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/melbourne" component={Melbourne} />
      <Route path="/sydney" component={Sydney} />
      <Route path="/services" component={Services} />
      <Route path="/directory" component={Directory} />
      <Route path="/featured" component={Featured} />
      <Route path="/advertise" component={Advertise} />
      <Route path="/submit" component={Submit} />
      <Route path="/about" component={About} />
      <Route path="/contact" component={Contact} />
      <Route path="/faq" component={FAQ} />
      <Route path="/affiliate" component={Affiliate} />
      <Route path="/privacy" component={Privacy} />
      
      {/* Dynamic Routes */}
      <Route path="/articles/:slug" component={ArticlePage} />
      <Route path="/:city/:suburb" component={SuburbPage} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <DataProvider>
          <WouterRouter hook={useHashLocation}>
            <AppLayout>
              <Router />
            </AppLayout>
          </WouterRouter>
        </DataProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
