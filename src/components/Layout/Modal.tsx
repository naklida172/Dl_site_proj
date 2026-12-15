import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
}

const openModalStack: string[] = [];
let scrollLockCount = 0;
let previousOverflow = '';

function acquireScrollLock(): () => void {
  if (typeof document === 'undefined') return () => undefined;
  if (scrollLockCount === 0) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  scrollLockCount += 1;
  return () => {
    scrollLockCount = Math.max(0, scrollLockCount - 1);
    if (scrollLockCount === 0) {
      document.body.style.overflow = previousOverflow;
    }
  };
}

export const Modal: React.FC<ModalProps> = ({ open, onClose, title, children, footer, wide }) => {
  const modalId = useId();
  const titleId = `${modalId}-title`;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const mouseDownOnBackdropRef = useRef(false);

  useEffect(() => {
    if (!open) return;
    openModalStack.push(modalId);
    const releaseLock = acquireScrollLock();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && openModalStack[openModalStack.length - 1] === modalId) {
        e.stopPropagation();
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      const idx = openModalStack.lastIndexOf(modalId);
      if (idx >= 0) openModalStack.splice(idx, 1);
      window.removeEventListener('keydown', onKey);
      releaseLock();
    };
  }, [open, modalId]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        mouseDownOnBackdropRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (mouseDownOnBackdropRef.current && e.target === e.currentTarget) {
          onCloseRef.current();
        }
        mouseDownOnBackdropRef.current = false;
      }}
    >
      <div
        className={`modal-box ${wide ? 'modal-wide' : ''}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="modal-sheet-handle" aria-hidden="true" />
        <div className="modal-head">
          <h3 id={titleId} className="modal-title">{title}</h3>
          <button type="button" className="btn btn-icon" onClick={() => onCloseRef.current()} aria-label="Close">
            <X size={15} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>,
    document.body
  );
};
