export const metadata = { title: 'CitiCore | Real-Time Enterprise Banking & SQL Lab' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', backgroundColor: '#F4F6F9', color: '#0F172A', margin: 0 }}>
        {children}
      </body>
    </html>
  );
}
