export const metadata = { title: 'Core Banking SQL & PL/SQL Dashboard' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', backgroundColor: '#0f172a', color: '#f8fafc', margin: 0, padding: '24px' }}>
        {children}
      </body>
    </html>
  );
}
