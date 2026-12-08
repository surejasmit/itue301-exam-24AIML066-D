import { Outlet } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';

function MainLayout() {
  return (
    <div className="app-shell">
      <Navbar />
      <div className="app-body">
        <Sidebar />
        <main className="main-content">
          <div className="main-container">
            <Outlet />
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
}

export default MainLayout;
