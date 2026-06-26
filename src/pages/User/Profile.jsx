import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Camera } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@store/authStore';
import authService from '@services/authService';
import { LabeledInput } from '@components/ui/FormFields';
import Button from '@components/ui/Button';
import Avatar from '@components/ui/Avatar';
import { RoleBadge } from '@components/ui/Badges';

const profileSchema = z.object({
  name : z.string().min(2, 'Name must be at least 2 characters').max(60),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit number').optional().or(z.literal('')),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Required'),
  newPassword: z.string().min(8, 'Min 8 characters')
    .regex(/[A-Z]/, 'Add an uppercase letter')
    .regex(/[a-z]/, 'Add a lowercase letter')
    .regex(/\d/, 'Add a number')
    .regex(/[^A-Za-z0-9]/, 'Add a special character'),
});

export default function Profile() {
  const { user, setUser } = useAuthStore(s => ({ user: s.user, setUser: s.setUser }));
  const fileRef = useRef(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name || '', phone: user?.phone || '' },
  });

  const passwordForm = useForm({ resolver: zodResolver(passwordSchema) });

  const onSaveProfile = async (data) => {
    try {
      const res = await authService.updateMe(data);
      setUser(res.data.user);
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(err.message || 'Could not update profile.');
    }
  };

  const onChangePassword = async (data) => {
    try {
      await authService.changePassword(data);
      toast.success('Password changed successfully.');
      passwordForm.reset();
    } catch (err) {
      toast.error(err.message || 'Could not change password.');
    }
  };

  const onAvatarSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const res = await authService.updateAvatar(formData);
      setUser({ ...user, avatar: res.data.avatar });
      toast.success('Avatar updated.');
    } catch (err) {
      toast.error(err.message || 'Could not upload avatar.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="page-title">Profile</h1>

      {/* Avatar + identity card */}
      <div className="card p-6 flex items-center gap-4">
        <div className="relative">
          <Avatar user={user} size="xl" />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploadingAvatar}
            className="absolute -bottom-1 -right-1 w-7 h-7 bg-brand-600 rounded-full flex items-center justify-center text-white shadow-md hover:bg-brand-700"
          >
            <Camera size={13} />
          </button>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onAvatarSelect} />
        </div>
        <div>
          <p className="text-base font-bold text-gray-900">{user?.name}</p>
          <p className="text-sm text-gray-400 mb-1.5">{user?.email}</p>
          <RoleBadge role={user?.role} />
        </div>
      </div>

      {/* Profile form */}
      <div className="card p-6">
        <h2 className="section-title mb-4">Personal Information</h2>
        <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-4">
          <LabeledInput label="Full Name" error={profileForm.formState.errors.name?.message} {...profileForm.register('name')} />
          <LabeledInput label="Phone Number" hint="Optional" error={profileForm.formState.errors.phone?.message} {...profileForm.register('phone')} />
          <Button type="submit" loading={profileForm.formState.isSubmitting}>Save Changes</Button>
        </form>
      </div>

      {/* Notification preferences */}
      <div className="card p-6">
        <h2 className="section-title mb-4">Notification Preferences</h2>
        <div className="space-y-3">
          {[
            { key: 'email', label: 'Email notifications', desc: 'Receive updates about your issues via email' },
            { key: 'inApp', label: 'In-app notifications', desc: 'Receive real-time notifications in GramConnect' },
          ].map(pref => (
            <label key={pref.key} className="flex items-center justify-between cursor-pointer">
              <div>
                <p className="text-sm font-medium text-gray-800">{pref.label}</p>
                <p className="text-xs text-gray-400">{pref.desc}</p>
              </div>
              <input
                type="checkbox"
                defaultChecked={user?.notificationPreferences?.[pref.key] !== false}
                onChange={async (e) => {
                  try {
                    const res = await authService.updateMe({
                      notificationPreferences: { [pref.key]: e.target.checked },
                    });
                    setUser(res.data.user);
                  } catch {
                    toast.error('Could not update preference.');
                  }
                }}
                className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Change password */}
      <div className="card p-6">
        <h2 className="section-title mb-4">Change Password</h2>
        <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="space-y-4">
          <LabeledInput label="Current Password" type="password" error={passwordForm.formState.errors.currentPassword?.message} {...passwordForm.register('currentPassword')} />
          <LabeledInput label="New Password" type="password" error={passwordForm.formState.errors.newPassword?.message} {...passwordForm.register('newPassword')} />
          <Button type="submit" loading={passwordForm.formState.isSubmitting}>Update Password</Button>
        </form>
      </div>
    </div>
  );
}
