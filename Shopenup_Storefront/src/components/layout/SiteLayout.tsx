import Header from "./Header";
import Footer from "./Footer";
import OffcanvasPanels from "./OffcanvasPanels";
import TemplateScripts from "./TemplateScripts";

type SiteLayoutProps = {
  children: React.ReactNode;
  headerTransparent?: boolean;
  activePath?: string;
};

export default function SiteLayout({
  children,
  headerTransparent = false,
  activePath = "/",
}: SiteLayoutProps) {
  return (
    <div className="wrapper">
      <Header transparent={headerTransparent} activePath={activePath} />
      <main className="main-content">{children}</main>
      <Footer />
      <OffcanvasPanels />
      <TemplateScripts />
    </div>
  );
}
