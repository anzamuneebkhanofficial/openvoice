import MarketingHeader from "@/components/layout/MarketingHeader";
import MarketingFooter from "@/components/layout/MarketingFooter";

export default function MarketingLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-text-primary">
      <MarketingHeader />
      <main id="main-content" tabIndex={-1} className="flex-1">
        {children}
      </main>
      <MarketingFooter />
    </div>
  );
}
