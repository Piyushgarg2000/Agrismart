import React from 'react';

const Modal = ({ children, onClose }) => {
  return (
    <div className="modal-backdrop" onClick={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}>
      <div className="modal">
        {children}
      </div>
    </div>
  );
};

export default Modal;
