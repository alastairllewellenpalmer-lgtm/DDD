import './globals.css';

export const metadata = {
  title: 'Weekly Pulse | Hive Perform',
  description: 'Sales funnel visualization',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
