import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppRouter from './routers/AppRouter';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('UI Render Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 32, maxWidth: 640, margin: '60px auto', fontFamily: 'sans-serif' }}>
          <h2 style={{ color: '#b91c1c', marginBottom: 8 }}>Đã xảy ra lỗi hiển thị giao diện</h2>
          <p style={{ color: '#475569', marginBottom: 16 }}>
            {this.state.error?.message || 'Lỗi không xác định.'}
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.location.reload()}
          >
            Tải lại trang
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
