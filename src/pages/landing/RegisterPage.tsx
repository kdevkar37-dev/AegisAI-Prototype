import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { Badge, Button, Card, CardBody, Input, Select } from '@/components/common/UI';
import { ShelterSubtype, UserRole } from '@/types';

export const RegisterPage: React.FC = () => {
  const { registerAccount } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('Aegis@123');
  const [role, setRole] = useState<UserRole>('citizen');
  const [shelterSubtype, setShelterSubtype] = useState<ShelterSubtype>('rehab');
  const [organizationName, setOrganizationName] = useState('');
  const [city, setCity] = useState('Pune');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerAccount({
      name,
      email,
      password,
      phone,
      role,
      shelterSubtype: role === 'shelter' ? shelterSubtype : undefined,
      organizationName: role !== 'citizen' ? organizationName : undefined,
      city,
    });
    toast({
      title: 'Account Registered',
      description: `Created ${role} profile in local prototype storage.`,
      variant: 'success',
    });
    if (role === 'hospital') navigate('/hospital/register');
    else if (role === 'shelter') navigate('/shelter/register');
    else if (role === 'responder') navigate('/responder/dashboard');
    else if (role === 'admin') navigate('/admin/dashboard');
    else navigate('/citizen/dashboard');
  };

  return (
    <PublicLayout>
      <div className="max-w-xl mx-auto px-4 py-12">
        <Card>
          <CardBody className="p-6 space-y-5">
            <div>
              <Badge tone="blue">AegisAI Onboarding</Badge>
              <h1 className="text-xl font-bold text-slate-900 mt-2">Create Portal Account</h1>
              <p className="text-xs text-slate-500 mt-1">
                Hospitals and Shelter organizations can complete detailed multi-step verification right after signup.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Select label="Select Portal Role" value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
                <option value="citizen">Citizen</option>
                <option value="hospital">Hospital Management</option>
                <option value="shelter">Shelter Management (Rehab / NGO / Govt Complex)</option>
                <option value="responder">SDRF Responder</option>
              </Select>

              {role === 'shelter' && (
                <Select
                  label="Shelter Organization Subtype"
                  value={shelterSubtype}
                  onChange={(e) => setShelterSubtype(e.target.value as ShelterSubtype)}
                >
                  <option value="rehab">Rehabilitation Center</option>
                  <option value="ngo">NGO (Non-Governmental Organization)</option>
                  <option value="govt">Government Complex</option>
                </Select>
              )}

              {role !== 'citizen' && (
                <Input
                  label="Organization / Unit Name"
                  required
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  placeholder="e.g., Sahyadri Care Hospital or Hope NGO"
                />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input label="Full Name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" />
                <Input label="Mobile Number" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98XXXXXXXX" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input label="Email Address" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@org.in" />
                <Input label="City" required value={city} onChange={(e) => setCity(e.target.value)} />
              </div>

              <Input label="Password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />

              <Button type="submit" className="w-full" size="lg">
                Register & Continue
              </Button>
            </form>

            <div className="text-center text-xs text-slate-600">
              Already have credentials?{' '}
              <Link to="/login" className="font-semibold text-blue-600 hover:underline">
                Sign in with Demo Accounts
              </Link>
            </div>
          </CardBody>
        </Card>
      </div>
    </PublicLayout>
  );
};
