import React from 'react';
import { Button } from '../ui/button';

export default function ContactImport({ onImport, onCancel }) {
  const handleImport = () => {
    // Mock import
    onImport();
    onCancel();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Importar Contatos</h2>
        <p className="mb-4">Funcionalidade de importação em desenvolvimento.</p>
        <div className="flex gap-2">
          <Button onClick={handleImport}>Importar</Button>
          <Button variant="outline" onClick={onCancel}>Cancelar</Button>
        </div>
      </div>
    </div>
  );
}