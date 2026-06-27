import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import { Sprout } from "lucide-react";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-title",
  subsets: ["latin"],
});

export const metadata = {
  title: "TreeFi | Support Local Gardens, Farms, & Parks",
  description: "A minimalistic crowdfunding platform to back nurseries, local parks, green farms, and community gardens across India directly via UPI.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', margin: 0 }}>
        <Header />
        
        <main style={{ flex: 1 }}>
          {children}
        </main>

        <footer style={{ 
          backgroundColor: 'var(--bg-secondary)', 
          borderTop: '1px solid var(--border)', 
          padding: '48px 0', 
          marginTop: '64px',
          color: 'var(--text-muted)'
        }}>
          <div className="container" style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '24px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: 800 }}>
              <Sprout size={24} />
              <span style={{ fontFamily: 'var(--font-title)' }}>TreeFi</span>
            </div>
            
            <p style={{ fontSize: '0.9rem' }}>
              &copy; {new Date().getFullYear()} TreeFi. Supporting urban forestry and community green spaces. Made with love for nature.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
