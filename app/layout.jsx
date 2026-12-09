import './globals.css';
import 'lenis/dist/lenis.css';

export const metadata = {
  title: 'Koenigsegg — Performance Without Compromise',
  description: 'Independent thinking. Relentless engineering. Performance without compromise.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#08090a" />
        <link rel="preconnect" href="https://koenigsegg-cdn-g7eehhd6f0ewcaff.z02.azurefd.net" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500&family=Manrope:wght@300;400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
