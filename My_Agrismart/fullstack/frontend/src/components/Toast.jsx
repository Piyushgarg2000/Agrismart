import React from 'react';

const Toast = ({ message, type }) => {
  let icon = '✅ ';
  if (type === 'error') icon = '❌ ';
  else if (type === 'warn') icon = '⚠️ ';

  return (
    <div className={`toast ${type !== 'success' ? type : ''}`}>
      {icon}{message}
    </div>
  );
};

export default Toast;
