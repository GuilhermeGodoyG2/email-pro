import React from 'react';
import { Button } from '../ui/button';

export default function CampaignPreview({ campaign, onClose }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Preview: {campaign.name}</h2>
          <Button variant="outline" onClick={onClose}>Fechar</Button>
        </div>
        <div className="border rounded p-4">
          <h3 className="font-semibold mb-2">Assunto: {campaign.subject}</h3>
          <div dangerouslySetInnerHTML={{ __html: campaign.content }} />
        </div>
      </div>
    </div>
  );
}
