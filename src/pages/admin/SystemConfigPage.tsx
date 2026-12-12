import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { Button, Card, CardBody, CardHeader, Input, PageHeader } from '@/components/common/UI';

export const SystemConfigPage: React.FC = () => {
  const { systemConfig, updateSystemConfig } = useAegisStore();
  const { toast } = useToast();
  const [cfg, setCfg] = useState(systemConfig);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSystemConfig(cfg);
    toast({ title: 'System Configuration Saved', description: 'Platform settings updated globally.', variant: 'success' });
  };

  return (
    <PortalLayout>
      <PageHeader title="System Configuration" subtitle="Manage disaster categories, severity SLA thresholds, registration rules, security & maintenance mode" />

      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader title="Application, Registration & Session Settings" />
            <CardBody className="space-y-4">
              <Input label="Platform Display Name" value={cfg.appName} onChange={(e) => setCfg({ ...cfg, appName: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Session Timeout (mins)"
                  type="number"
                  value={cfg.sessionTimeoutMinutes}
                  onChange={(e) => setCfg({ ...cfg, sessionTimeoutMinutes: Number(e.target.value) })}
                />
                <Input
                  label="Max Evidence Upload (MB)"
                  type="number"
                  value={cfg.maxUploadSizeMb}
                  onChange={(e) => setCfg({ ...cfg, maxUploadSizeMb: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2 text-xs pt-2">
                {(
                  [
                    ['maintenanceMode', 'Enable Maintenance Mode Banner'],
                    ['allowPublicCitizenSignup', 'Allow Public Citizen Registration'],
                    ['requireAdminOrgVerification', 'Require Admin Verification for Hospitals & Shelters'],
                    ['autoRunAiOnIncident', 'Auto-Trigger Multi-Agent AI Analysis on New Incidents'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="flex items-center justify-between rounded-lg border border-slate-200 p-2.5 cursor-pointer">
                    <span className="font-medium text-slate-800">{label}</span>
                    <input
                      type="checkbox"
                      checked={cfg[key]}
                      onChange={(e) => setCfg({ ...cfg, [key]: e.target.checked })}
                    />
                  </label>
                ))}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Severity SLA Thresholds & Notification Channels" />
            <CardBody className="space-y-4 text-xs">
              {(['Critical', 'High', 'Medium', 'Low'] as const).map((sev) => (
                <div key={sev} className="grid grid-cols-3 items-center gap-3 rounded-lg bg-slate-50 border border-slate-200 p-2.5">
                  <span className="font-bold text-slate-900">{sev}</span>
                  <Input
                    label="Target SLA (min)"
                    type="number"
                    value={cfg.severityThresholds[sev].maxResponseMinutes}
                    onChange={(e) =>
                      setCfg({
                        ...cfg,
                        severityThresholds: {
                          ...cfg.severityThresholds,
                          [sev]: { ...cfg.severityThresholds[sev], maxResponseMinutes: Number(e.target.value) },
                        },
                      })
                    }
                  />
                  <label className="flex items-center gap-2 pt-4">
                    <input
                      type="checkbox"
                      checked={cfg.severityThresholds[sev].autoEscalate}
                      onChange={(e) =>
                        setCfg({
                          ...cfg,
                          severityThresholds: {
                            ...cfg.severityThresholds,
                            [sev]: { ...cfg.severityThresholds[sev], autoEscalate: e.target.checked },
                          },
                        })
                      }
                    />
                    Auto-Escalate
                  </label>
                </div>
              ))}
              <div className="pt-2">
                <p className="font-semibold text-slate-700 mb-2">Active Notification Channels</p>
                <div className="flex flex-wrap gap-3">
                  {(['inApp', 'email', 'sms', 'push'] as const).map((ch) => (
                    <label key={ch} className="inline-flex items-center gap-1.5 border border-slate-200 rounded-lg px-3 py-1.5">
                      <input
                        type="checkbox"
                        checked={cfg.enabledChannels[ch]}
                        onChange={(e) =>
                          setCfg({ ...cfg, enabledChannels: { ...cfg.enabledChannels, [ch]: e.target.checked } })
                        }
                      />
                      <span className="uppercase">{ch}</span>
                    </label>
                  ))}
                </div>
              </div>
            </CardBody>
          </Card>
        </div>

        <div className="flex justify-end">
          <Button type="submit" size="lg">
            <Save className="h-4 w-4" /> Save System Configuration
          </Button>
        </div>
      </form>
    </PortalLayout>
  );
};
