import React from 'react';

const LoadingSpinner = ({ message = 'Loading...', fullScreen = false }) => {
  return (
    <div
      className="loading-box"
      style={fullScreen ? { minHeight: '100vh' } : undefined}
    >
      <div className="spinner" />
      <span>{message}</span>
    </div>
  );
};

export default LoadingSpinner;
