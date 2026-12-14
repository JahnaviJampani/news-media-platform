
import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';

function ReaderLayout() {
  return (
    <div className="reader-layout">

      <Navbar />

      <main className="reader-content">
        <Outlet />
      </main>

      <Footer />

    </div>
  );
}

export default ReaderLayout;
