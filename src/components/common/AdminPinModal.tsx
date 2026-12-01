import React, { useState, useEffect, useRef } from 'react';
import { X, Lock, ShieldCheck, Delete, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface AdminPinModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminPinModal: React.FC<AdminPinModalProps> = ({ isOpen, onClose }) => {
  const { unlockAdminMode, storeSettings } = useApp();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError('');
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isDefaultPin = (storeSettings.adminPin || '1234') === '1234';

  const attemptUnlock = (code: string) => {
    const ok = unlockAdminMode(code);
    if (!ok) {
      setError('PIN incorrecto. Intentá nuevamente.');
      setPin('');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const handleDigit = (digit: string) => {
    setError('');
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    if (next.length === 4) {
      setTimeout(() => attemptUnlock(next), 120);
    }
  };

  const handleBackspace = () => {
    setError('');
    setPin((prev) => prev.slice(0, -1));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/[^0-9]/g, '').slice(0, 4);
    setError('');
    setPin(cleaned);
    if (cleaned.length === 4) {
      setTimeout(() => attemptUnlock(cleaned), 120);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length < 4) {
      setError('Ingresá los 4 dígitos del PIN.');
      return;
    }
    attemptUnlock(pin);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl animate-in zoom-in-95 cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
              <Lock className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100">Acceso Dueño / Admin</h2>
              <p className="text-[11px] text-slate-400">
                Ingresá el PIN para ver costos y configuración
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* PIN Display & Hidden Input for Keyboard */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="flex justify-center gap-3">
            {[0, 1, 2, 3].map((idx) => {
              const filled = pin.length > idx;
              return (
                <div
                  key={idx}
                  onClick={() => inputRef.current?.focus()}
                  className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 font-mono text-xl font-black transition-all ${
                    filled
                      ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.2)]'
                      : 'border-slate-700 bg-slate-950 text-slate-500'
                  }`}
                >
                  {filled ? '•' : ''}
                </div>
              );
            })}
          </div>

          <input
            ref={inputRef}
            type="password"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={pin}
            onChange={handleInputChange}
            className="sr-only"
            aria-label="PIN de Administrador"
          />

          {error && (
            <div className="flex items-center justify-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-400">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Numeric Keypad */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => handleDigit(n)}
                className="h-11 rounded-xl border border-slate-800 bg-slate-950 font-mono text-base font-bold text-slate-100 hover:border-slate-700 hover:bg-slate-800 active:scale-95 transition"
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              onClick={onClose}
              className="h-11 rounded-xl border border-slate-800 bg-slate-950 text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="h-11 rounded-xl border border-slate-800 bg-slate-950 font-mono text-base font-bold text-slate-100 hover:border-slate-700 hover:bg-slate-800 active:scale-95 transition"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              title="Borrar"
              className="h-11 flex items-center justify-center rounded-xl border border-slate-800 bg-slate-950 text-slate-400 hover:bg-slate-800 hover:text-slate-200 active:scale-95 transition"
            >
              <Delete className="h-4.5 w-4.5" />
            </button>
          </div>

          {isDefaultPin && (
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5 text-center text-[11px] text-slate-400">
              <ShieldCheck className="inline h-3.5 w-3.5 text-cyan-400 mr-1 -mt-0.5" />
              PIN inicial: <strong className="font-mono text-cyan-400">1234</strong>{' '}
              <span className="text-slate-500">(cambialo luego en ⚙️ Configuración)</span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
