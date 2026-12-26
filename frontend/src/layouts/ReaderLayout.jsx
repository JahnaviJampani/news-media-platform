import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';

// Define the shared layout for reader pages.
function ReaderLayout() {
  return (
    <div className="reader-layout">

      {/* Display the common navigation bar */}
      <Navbar />

      {/* Render the active nested reader route */}
      <main className="reader-content">
        <Outlet />
      </main>

      {/* Display the common footer */}
      <Footer />

    </div>
  );
}

export default ReaderLayout;