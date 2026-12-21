import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import LoginSignupcomponent from "./components/login/LoginSignupcomponent";
import LandingComponent from "./components/landing/LandingComponent";
import ConsoleComponent from './components/console/ConsoleComponent';
import ClientCode from './components/ClientCode/ClientCode';
import Navbar from './components/navbar/Navbar';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Kit from './components/kit/Kit';
import CartPages from './components/kit/CartPages';
import AdminProducts from './components/admin/AdminProducts';

// Layout component to conditionally render Navbar
function Layout() {
  const location = useLocation();
  const hideNavbar = location.pathname === '/loginsignup';

  return (
    <>
      {!hideNavbar && <Navbar />}
      <Routes>
        <Route path="/loginsignup" element={<LoginSignupcomponent />} />
        <Route path="/" element={<LandingComponent />} />
        <Route path="/console" element={<ConsoleComponent />} />
        <Route path="/codebase" element={<ClientCode />} />
        <Route path="/kit" element={<Kit />} />
        <Route path="/cart" element={<CartPages />} />
        <Route path="/admin" element={<AdminProducts />} />
      </Routes>
    </>
  );
}


class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 20, color: 'red', background: '#222' }}>
          <h1>Something went wrong.</h1>
          <pre>{this.state.error?.toString()}</pre>
        </div>
      );
    }

    return this.props.children;
  }
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CartProvider>
          <Router>
            <Layout />
          </Router>
        </CartProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
