import React from 'react';

const HumenBadge = () => {
  return (
    <div style={{
      position: 'fixed',
      bottom: 16,
      right: 16,
      width: 14,
      height: 14,
      borderRadius: '50%',
      background: '#00ff88',
      boxShadow: '0 0 8px #00ff88, 0 0 18px #00ff88',
      zIndex: 9999,
      animation: 'pulse 1.8s infinite'
    }}></div>
  );
};

export default HumenBadge;
