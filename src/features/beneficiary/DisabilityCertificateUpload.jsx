import React, { useState } from 'react';
import { FileText, Upload, ShieldCheck, Trash2, CheckCircle2 } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import { Input } from '../../components/ui/Input';

const CERTIFICATE_TYPE_OPTIONS = [
  'UDID Card (Unique Disability ID)',
  'Government Medical Board Disability Certificate',
  'Hospital / Specialist Medical Certificate',
  'Temporary Injury / Mobility Certificate',
];

export default function DisabilityCertificateUpload({ compact = false }) {
  const { user } = useAuth();
  const { store, uploadDisabilityCertificate, removeDisabilityCertificate } = useAppData();
  const { announce } = useAccessibility();

  const [certificateType, setCertificateType] = useState(CERTIFICATE_TYPE_OPTIONS[0]);
  const [referenceNumber, setReferenceNumber] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const allCerts = store.disabilityCertificates || [];
  const myCerts = allCerts.filter(
    (c) => c.userId === user?.id || (user?.id === 'usr-ben-01' && c.beneficiaryName === 'Ananya Rao')
  );

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setError('');
    setSuccessMsg('');
    if (!file) {
      setSelectedFile(null);
      return;
    }
    setSelectedFile({
      name: file.name,
      sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      rawFile: file,
    });
  };

  const handleUpload = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!selectedFile) {
      setError('Please choose a PDF or image file of your disability certificate.');
      return;
    }

    const created = uploadDisabilityCertificate(
      {
        userId: user?.id || 'usr-ben-01',
        beneficiaryName: user?.name || 'Beneficiary',
        disabilityType: user?.disabilityLabel || 'Disability Support',
        certificateType,
        referenceNumber: referenceNumber.trim() || 'Not provided',
        fileName: selectedFile.name,
        fileSizeLabel: selectedFile.sizeLabel,
        rawFile: selectedFile.rawFile,
      },
      user?.name || 'Beneficiary'
    );

    setSelectedFile(null);
    setReferenceNumber('');
    const msg = `${created.certificateType} (${created.fileName}) uploaded for review.`;
    setSuccessMsg(msg);
    announce(msg);
  };

  return (
    <div className="bg-white rounded-2xl border border-surface-border shadow-soft p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-ink-main flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" aria-hidden="true" />
            <span>Disability Certificate Upload</span>
          </h2>
          <p className="text-xs text-ink-secondary mt-1">
            Anyone with a visual, physical, or temporary disability can upload their certificate (UDID / Medical Board / Hospital letter) for verification and exam eligibility.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-primary">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          Protected Access
        </span>
      </div>

      {/* Existing Uploaded Certificates */}
      {myCerts.length > 0 && (
        <div className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            Your Uploaded Certificates
          </p>
          {myCerts.map((cert) => (
            <div
              key={cert.id}
              className="p-3.5 rounded-xl bg-surface-bg border border-surface-border flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold text-sm text-ink-main">{cert.certificateType}</p>
                  <StatusBadge status={cert.status} />
                </div>
                <p className="text-xs text-ink-secondary mt-0.5">
                  File: <strong>{cert.fileName}</strong> ({cert.fileSizeLabel}) • Category: {cert.disabilityType} • Uploaded: {cert.uploadedAt}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                icon={Trash2}
                aria-label={`Remove certificate ${cert.fileName}`}
                onClick={() => removeDisabilityCertificate(cert.id, user?.name || 'Beneficiary')}
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Upload Form */}
      <form onSubmit={handleUpload} className="space-y-4 pt-2 border-t border-surface-border">
        <div className="space-y-2">
          <span className="block text-sm font-bold text-ink-main">
            1. Choose Certificate Type (No Typing Needed)
          </span>
          <div className={`grid grid-cols-1 ${compact ? '' : 'sm:grid-cols-2'} gap-2`}>
            {CERTIFICATE_TYPE_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setCertificateType(opt)}
                aria-pressed={certificateType === opt}
                className={`touch-target p-3 rounded-xl border text-left text-xs font-semibold transition flex items-center justify-between gap-2 ${
                  certificateType === opt
                    ? 'border-primary bg-primary-50 text-primary'
                    : 'border-surface-border bg-surface-bg text-ink-main hover:bg-slate-100'
                }`}
              >
                <span>{opt}</span>
                {certificateType === opt && <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label
              htmlFor="disability-cert-file"
              className="block text-sm font-semibold text-ink-main mb-1.5"
            >
              2. Select Certificate File (PDF, JPG, PNG) <span className="text-semantic-error">*</span>
            </label>
            <input
              id="disability-cert-file"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,image/*"
              onChange={handleFileChange}
              className="block w-full text-sm text-ink-secondary file:mr-3 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-primary-50 file:text-primary hover:file:bg-blue-100 border border-surface-border rounded-xl bg-white p-1.5"
            />
          </div>

          <Input
            label="UDID / Certificate Number (Optional)"
            value={referenceNumber}
            onChange={(e) => setReferenceNumber(e.target.value)}
            placeholder="Optional certificate ID"
          />
        </div>

        {selectedFile && (
          <p className="text-xs font-medium text-secondary">
            Ready to upload: <strong>{selectedFile.name}</strong> ({selectedFile.sizeLabel})
          </p>
        )}

        {error && (
          <p role="alert" className="text-xs font-semibold text-semantic-error">
            {error}
          </p>
        )}

        {successMsg && (
          <div role="status" className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-semantic-success">
            {successMsg}
          </div>
        )}

        <Button type="submit" icon={Upload}>
          Upload Disability Certificate
        </Button>
      </form>
    </div>
  );
}
