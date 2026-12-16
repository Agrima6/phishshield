'use client';

import React, { useState, useEffect } from 'react';
import {
  FileCode,
  QrCode as QrCodeIcon,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  Upload,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { api, API_BASE } from '@/lib/api';
import { renderTemplateEmailHtml } from '@/lib/templateEmail';
import { VisualTemplateEditor } from '@/components/templates/VisualTemplateEditor';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import Link from 'next/link';

const THEME_OPTIONS = [
  'IT & Security',
  'Finance & Payroll',
  'HR & Benefits',
  'Productivity & Collaboration',
  'Shipping & Delivery',
  'Seasonal & Awareness',
];

const QR_THEME = 'QR Phishing';
const QR_DEFAULT_BODY = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#111827;font-size:14px;line-height:1.6;">
  <p>Hi {{first_name}},</p>
  <p>To continue, please scan the QR code below with your phone to verify your identity.</p>
  <div style="text-align:center;margin:24px 0;">{{qr_code}}</div>
  <p style="color:#6b7280;font-size:12px;">If you did not expect this message, please contact IT.</p>
</div>`;

// Templates in the library may carry a numbered prefix (e.g. "10. Advanced &
// Department-Specific"); show and filter on the clean category label only.
const cleanCategory = (theme: string) => (theme || '').replace(/^\s*\d+\.\s*/, '').trim();

type Mode = 'email' | 'qr';

export function TemplatesManager({ mode }: { mode: Mode }) {
  const isQr = mode === 'qr';
  const defaultCategory = isQr ? 'qr-code' : 'credential-harvester';
  const defaultTheme = isQr ? QR_THEME : THEME_OPTIONS[0];
  const emptyForm = {
    name: '',
    category: defaultCategory,
    theme: defaultTheme,
    subject: '',
    body: isQr ? QR_DEFAULT_BODY : '',
    description: '',
    thumbnail: '',
  };

  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [themeFilter, setThemeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [previewOpen, setPreviewOpen] = useState(false);
  const [activeTemplate, setActiveTemplate] = useState<any | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [creationMode, setCreationMode] = useState<'manual' | 'ai'>('manual');

  // Image Upload State
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');

  // Edit Modal State
  const [editOpen, setEditOpen] = useState(false);
  const [editingId, setEditingId] = useState<string>('');
  const [editMode, setEditMode] = useState<'update' | 'clone'>('update');
  const [editUploading, setEditUploading] = useState(false);
  const [editTemp, setEditTemp] = useState({ ...emptyForm });

  // AI Occasion Generator State (email mode only)
  const [generating, setGenerating] = useState(false);
  const [createEditorKey, setCreateEditorKey] = useState(0);
  const [aiOccasion, setAiOccasion] = useState('Diwali');

  const [newTemp, setNewTemp] = useState({ ...emptyForm });

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const data = await api.templates.list();
      setTemplates(data);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load templates.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const openCreate = () => {
    setCreationMode('manual');
    setNewTemp({ ...emptyForm });
    setImagePreview('');
    setCreateEditorKey((k) => k + 1);
    setCreateOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size exceeds the 5 MB limit.');
      return;
    }
    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await api.uploadImage(formData);
      setNewTemp((prev) => ({ ...prev, thumbnail: res.url }));
      setImagePreview(res.url);
      toast.success('Template image uploaded successfully.');
    } catch (err: any) {
      toast.error(err.message || 'Failed to upload image.');
    } finally {
      setUploading(false);
    }
  };

  const handleAIGenerate = async () => {
    setGenerating(true);
    try {
      const result = await api.ai.generateTemplate(aiOccasion);
      setNewTemp({
        name: `${aiOccasion} Security Awareness`,
        category: 'link-click',
        theme: 'Seasonal & Awareness',
        subject: result.subject || '',
        body: result.body || '',
        description: `Gemini AI-generated awareness template for ${aiOccasion}.`,
        thumbnail: result.thumbnail || '🎨',
      });
      setImagePreview('');
      setCreateEditorKey((k) => k + 1);
      toast.success(`Generated template options for ${aiOccasion} successfully.`);
    } catch (err: any) {
      toast.error(err.message || 'AI template generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  const qrBodyValid = (body: string) => !isQr || /\{\{qr_code\}\}/.test(body);

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTemp.name || !newTemp.subject || !newTemp.body) {
      toast.error('Template name, subject, and body content are required.');
      return;
    }
    if (!qrBodyValid(newTemp.body)) {
      toast.error('A QR template must include the QR code — use "Insert QR code" in the editor.');
      return;
    }
    try {
      const thumbnailVal = newTemp.thumbnail || (
        isQr ? '🔳' : newTemp.category === 'credential-harvester' ? '🔑' : newTemp.category === 'link-click' ? '🔗' : '📎'
      );
      await api.templates.create({
        name: newTemp.name,
        category: isQr ? 'qr-code' : newTemp.category,
        theme: isQr ? QR_THEME : newTemp.theme,
        subject: newTemp.subject,
        body: newTemp.body,
        description: newTemp.description,
        thumbnail: thumbnailVal,
      });
      toast.success(`Template "${newTemp.name}" created successfully.`);
      setCreateOpen(false);
      setNewTemp({ ...emptyForm });
      setImagePreview('');
      loadTemplates();
    } catch (err: any) {
      toast.error(err.message || 'Failed to create template.');
    }
  };

  const handleOpenEdit = (temp: any) => {
    setEditMode('update');
    setEditingId(temp._id || temp.id);
    setEditTemp({
      name: temp.name || '',
      category: temp.category || defaultCategory,
      theme: temp.theme || defaultTheme,
      subject: temp.subject || '',
      body: temp.body || '',
      description: temp.description || '',
      thumbnail: temp.thumbnail || '',
    });
    setEditOpen(true);
  };

  const handleOpenClone = (temp: any) => {
    setEditMode('clone');
    setEditingId('');
    setEditTemp({
      name: `${temp.name || 'Untitled'} (Copy)`,
      category: temp.category || defaultCategory,
      theme: temp.theme || defaultTheme,
      subject: temp.subject || '',
      body: temp.body || '',
      description: temp.description || '',
      thumbnail: temp.thumbnail || '',
    });
    setEditOpen(true);
  };

  const handleEditImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size exceeds the 5 MB limit.');
      return;
    }
    setEditUploading(true);
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await api.uploadImage(formData);
      setEditTemp((prev) => ({ ...prev, thumbnail: res.url }));
      toast.success('Template image uploaded successfully.');
    } catch (err: any) {
      toast.error(err.message || 'Failed to upload image.');
    } finally {
      setEditUploading(false);
    }
  };

  const handleUpdateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTemp.name || !editTemp.subject || !editTemp.body) {
      toast.error('Template name, subject, and body content are required.');
      return;
    }
    if (!qrBodyValid(editTemp.body)) {
      toast.error('A QR template must include the QR code — use "Insert QR code" in the editor.');
      return;
    }
    try {
      const payload = {
        name: editTemp.name,
        category: isQr ? 'qr-code' : editTemp.category,
        theme: isQr ? QR_THEME : editTemp.theme,
        subject: editTemp.subject,
        body: editTemp.body,
        description: editTemp.description,
        thumbnail: editTemp.thumbnail,
      };
      if (editMode === 'clone') {
        await api.templates.create(payload);
        toast.success(`Saved "${editTemp.name}" as a new custom template.`);
      } else {
        await api.templates.update(editingId, payload);
        toast.success(`Template "${editTemp.name}" updated successfully.`);
      }
      setEditOpen(false);
      loadTemplates();
    } catch (err: any) {
      toast.error(err.message || (editMode === 'clone' ? 'Failed to save template.' : 'Failed to update template.'));
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    if (!confirm('Are you sure you want to delete this custom template?')) return;
    try {
      await api.templates.delete(id);
      toast.success('Template removed successfully.');
      loadTemplates();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete template.');
    }
  };

  const handlePreview = (temp: any) => {
    setActiveTemplate(temp);
    setPreviewOpen(true);
  };

  // Scope to this page's channel, then search / category filter.
  const scoped = templates.filter((t) => (isQr ? t.category === 'qr-code' : t.category !== 'qr-code'));
  const categoryOptions = Array.from(new Set(scoped.map((t) => cleanCategory(t.theme)).filter(Boolean))).sort();
  const filteredTemplates = scoped.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.subject || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTheme = themeFilter === 'all' ? true : cleanCategory(t.theme) === themeFilter;
    return matchesSearch && matchesTheme;
  });

  const getThumbnailElement = (thumbnail: string) => {
    if (!thumbnail) return <span className="text-2xl">📁</span>;
    if (thumbnail.startsWith('http') || thumbnail.startsWith('/')) {
      const srcUrl = thumbnail.startsWith('/') ? `${API_BASE}${thumbnail}` : thumbnail;
      // eslint-disable-next-line @next/next/no-img-element
      return (
        <img
          src={srcUrl}
          alt="thumbnail"
          className="w-10 h-10 rounded object-cover border border-slate-200"
          onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
        />
      );
    }
    return <span className="text-2xl">{thumbnail}</span>;
  };

  const categoryBadge = (temp: any) => {
    if (temp.category === 'qr-code') return <Badge variant="info" className="text-[10px]">QR Code</Badge>;
    const variant = temp.category === 'credential-harvester' ? 'danger' : temp.category === 'link-click' ? 'warning' : 'info';
    return <Badge variant={variant} className="capitalize text-[10px]">{(temp.category || '').replace('-', ' ')}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-sans">
            {isQr ? 'QR Phishing Templates' : 'Email Phishing Templates'}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {isQr
              ? 'Create and edit QR-code phishing email scenarios. Each embeds a trackable QR, unique per recipient.'
              : 'Explore standard email phishing payloads or craft tailor-made templates.'}
          </p>
        </div>
        <Button onClick={openCreate} className="flex items-center gap-1.5 size-sm">
          <Plus className="h-4 w-4" /> New Template
        </Button>
      </div>

      {/* Search / Filter header */}
      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search templates by keyword or email subject..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-1.5 w-full md:w-auto text-xs font-semibold">
            <span className="text-slate-500 shrink-0">Category:</span>
            <Select value={themeFilter} onChange={(e) => setThemeFilter(e.target.value)} className="w-56">
              <option value="all">All categories</option>
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Grid List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <RefreshCw className="h-10 w-10 text-primary animate-spin" />
          <span className="text-sm font-medium text-slate-500">Loading templates...</span>
        </div>
      ) : filteredTemplates.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-slate-200 rounded-lg bg-white">
          {isQr ? <QrCodeIcon className="h-12 w-12 text-slate-300 mx-auto mb-3" /> : <FileCode className="h-12 w-12 text-slate-300 mx-auto mb-3" />}
          <h3 className="text-sm font-semibold text-slate-700">No templates found</h3>
          <p className="text-xs text-slate-400 mt-1">Try modifying your search filter or create a new template.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((temp) => (
            <Card key={temp._id || temp.id} className="flex flex-col justify-between relative group hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  {getThumbnailElement(temp.thumbnail)}
                  <div className="flex items-center gap-1.5">
                    {categoryBadge(temp)}
                    {temp.is_global && <Badge variant="secondary" className="text-[10px]">Global</Badge>}
                  </div>
                </div>
                <CardTitle className="text-sm font-bold text-slate-800 mt-2 truncate">{temp.name}</CardTitle>
                {temp.theme && (
                  <span className="inline-block w-fit text-[10px] font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full mt-1">
                    {cleanCategory(temp.theme)}
                  </span>
                )}
                <CardDescription className="text-xs mt-1 text-slate-500 line-clamp-2 h-8 leading-relaxed">
                  {temp.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="text-xs pt-0">
                <div className="p-2 rounded bg-slate-50 border border-slate-200">
                  <span className="font-semibold text-slate-500">Subject:</span>
                  <p className="text-slate-700 font-medium truncate mt-0.5">{temp.subject}</p>
                </div>
              </CardContent>
              <CardFooter className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <Button variant="ghost" size="sm" onClick={() => handlePreview(temp)} className="flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" /> Preview
                </Button>
                <div className="flex gap-2">
                  {temp.is_global ? (
                    <Button variant="ghost" size="icon" onClick={() => handleOpenClone(temp)} title="Edit as a new custom template" className="text-slate-500 hover:text-slate-700 hover:bg-slate-100 h-8 w-8">
                      <Pencil className="h-4 w-4" />
                    </Button>
                  ) : (
                    <>
                      <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(temp)} className="text-slate-500 hover:text-slate-700 hover:bg-slate-100 h-8 w-8">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteTemplate(temp._id || temp.id)} className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 h-8 w-8">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                  <Link href="/dashboard/campaigns">
                    <Button variant="outline" size="sm">Use</Button>
                  </Link>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{isQr ? 'QR Email Preview' : 'Email Template Preview'}</DialogTitle>
            <DialogDescription>Exactly how this simulation renders in a recipient&apos;s inbox, with sample data filled in.</DialogDescription>
          </DialogHeader>
          {activeTemplate && (
            <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
              <div className="bg-slate-50 p-3 border-b border-slate-200 font-semibold space-y-1">
                <div><span className="text-slate-400">From:</span> {activeTemplate.sender_name || 'IT Security Team'} &lt;security@yourcompany.com&gt;</div>
                <div><span className="text-slate-400">Subject:</span> {activeTemplate.subject}</div>
              </div>
              <iframe
                title="Email preview"
                sandbox=""
                srcDoc={renderTemplateEmailHtml(activeTemplate)}
                className="w-full bg-white"
                style={{ height: '480px', border: 'none' }}
              />
            </div>
          )}
          <DialogFooter>
            <Button size="sm" onClick={() => setPreviewOpen(false)}>Close Preview</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editMode === 'clone' ? 'Edit as New Template' : 'Edit Simulation Template'}</DialogTitle>
            <DialogDescription>
              {editMode === 'clone'
                ? 'Global templates are shared and read-only - your changes are saved as a new custom template, leaving the original untouched.'
                : 'Update the subject, body, and other details of this template.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateTemplate} className="space-y-4 text-xs font-semibold">
            <div className={isQr ? '' : 'grid grid-cols-2 gap-4'}>
              <div>
                <label className="block text-slate-700 mb-1">Scenario Label Name</label>
                <Input required placeholder="e.g. Payslip is ready – scan to view" value={editTemp.name} onChange={(e) => setEditTemp({ ...editTemp, name: e.target.value })} />
              </div>
              {!isQr && (
                <div>
                  <label className="block text-slate-700 mb-1">Delivery Type</label>
                  <Select value={editTemp.category} onChange={(e) => setEditTemp({ ...editTemp, category: e.target.value })}>
                    <option value="credential-harvester">Credential Harvester</option>
                    <option value="link-click">Link Click</option>
                    <option value="malicious-attachment">Malicious Attachment</option>
                  </Select>
                </div>
              )}
            </div>

            {!isQr && (
              <div>
                <label className="block text-slate-700 mb-1">Theme</label>
                <Select value={editTemp.theme} onChange={(e) => setEditTemp({ ...editTemp, theme: e.target.value })}>
                  {THEME_OPTIONS.map((theme) => (<option key={theme} value={theme}>{theme}</option>))}
                </Select>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
              <div>
                <label className="block text-slate-700 mb-1">Brief Description</label>
                <Input placeholder="What this scenario tests." value={editTemp.description} onChange={(e) => setEditTemp({ ...editTemp, description: e.target.value })} />
              </div>
              <div>
                <label className="block text-slate-700 mb-1">Template Header Image / Icon</label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Input type="file" accept="image/*" onChange={handleEditImageUpload} className="hidden" id="edit-template-image-file" />
                    <label htmlFor="edit-template-image-file" className="flex items-center justify-center gap-1.5 p-2 border border-dashed border-slate-300 rounded-md cursor-pointer hover:bg-slate-50 transition-colors bg-white font-medium text-slate-600">
                      {editUploading ? <RefreshCw className="h-4 w-4 animate-spin text-primary" /> : <Upload className="h-4 w-4 text-slate-400" />}
                      {editUploading ? 'Uploading...' : 'Upload Image'}
                    </label>
                  </div>
                  {editTemp.thumbnail && <div className="w-10 h-10 shrink-0">{getThumbnailElement(editTemp.thumbnail)}</div>}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 mb-1">Email Subject Header</label>
              <Input required placeholder="e.g. Action needed: verify your account" value={editTemp.subject} onChange={(e) => setEditTemp({ ...editTemp, subject: e.target.value })} />
            </div>

            <div>
              <label className="block text-slate-700 mb-1">Email Body Content</label>
              <VisualTemplateEditor
                value={editTemp.body}
                onChange={(body) => setEditTemp((prev) => ({ ...prev, body }))}
                resetKey={editingId || editMode}
                enableQr={isQr}
              />
              {isQr && <p className="text-[10px] text-slate-400 mt-1 font-normal">Use the QR button in the toolbar to place the scannable code; it is unique per recipient when sent.</p>}
            </div>

            <DialogFooter>
              <Button type="button" variant="ghost" size="sm" onClick={() => setEditOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">{editMode === 'clone' ? 'Save as New Template' : 'Save Changes'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Create Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{isQr ? 'Create QR Phishing Template' : 'Craft Simulation Scenario'}</DialogTitle>
            <DialogDescription>{isQr ? 'Build a simulated email that contains a trackable QR code.' : 'Create a custom template payload mapping to company tools.'}</DialogDescription>
          </DialogHeader>

          {!isQr && (
            <div className="flex border-b border-slate-200 mb-4">
              <button type="button" className={`flex-1 py-2 text-center text-xs font-semibold border-b-2 transition-all ${creationMode === 'manual' ? 'border-primary text-primary font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'}`} onClick={() => setCreationMode('manual')}>
                Manual Builder
              </button>
              <button type="button" className={`flex-1 py-2 text-center text-xs font-semibold border-b-2 transition-all flex items-center justify-center gap-1.5 ${creationMode === 'ai' ? 'border-primary text-primary font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'}`} onClick={() => setCreationMode('ai')}>
                <Sparkles className="h-3.5 w-3.5 text-indigo-500 animate-pulse" /> AI Occasion Generator
              </button>
            </div>
          )}

          {!isQr && creationMode === 'ai' && (
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 mb-4 text-xs">
              <label className="block text-slate-700 font-bold mb-1.5">Select Occasion Theme</label>
              <div className="flex gap-2">
                <Select value={aiOccasion} onChange={(e) => setAiOccasion(e.target.value)} className="flex-1">
                  <option value="Diwali">Diwali (Festival of Lights)</option>
                  <option value="Holi">Holi (Festival of Colors)</option>
                  <option value="Christmas">Christmas Holiday Season</option>
                  <option value="New Year">New Year Bonus Announcements</option>
                  <option value="Independence Day">Independence Day Holidays</option>
                  <option value="Cyber Security Awareness">Cyber Security Awareness Month</option>
                  <option value="Phishing Awareness">Authenticator/MFA Phishing Test</option>
                  <option value="Company Announcements">Organizational Restructuring</option>
                  <option value="Password Security">Mandatory Password Expired Reset</option>
                  <option value="Data Privacy">GDPR/SOC2 Declaration</option>
                </Select>
                <Button type="button" onClick={handleAIGenerate} disabled={generating} className="bg-indigo-600 hover:bg-indigo-700 text-white shrink-0 flex items-center gap-1">
                  {generating ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  {generating ? 'Drafting...' : 'Generate'}
                </Button>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Uses Google Gemini AI to draft contextually relevant subject headers, body copies, and image tags.</p>
            </div>
          )}

          <form onSubmit={handleCreateTemplate} className="space-y-4 text-xs font-semibold">
            <div className={isQr ? '' : 'grid grid-cols-2 gap-4'}>
              <div>
                <label className="block text-slate-700 mb-1">Scenario Label Name</label>
                <Input required placeholder="e.g. Payslip is ready – scan to view" value={newTemp.name} onChange={(e) => setNewTemp({ ...newTemp, name: e.target.value })} />
              </div>
              {!isQr && (
                <div>
                  <label className="block text-slate-700 mb-1">Delivery Type</label>
                  <Select value={newTemp.category} onChange={(e) => setNewTemp({ ...newTemp, category: e.target.value })}>
                    <option value="credential-harvester">Credential Harvester</option>
                    <option value="link-click">Link Click</option>
                    <option value="malicious-attachment">Malicious Attachment</option>
                  </Select>
                </div>
              )}
            </div>

            {!isQr && (
              <div>
                <label className="block text-slate-700 mb-1">Theme</label>
                <Select value={newTemp.theme} onChange={(e) => setNewTemp({ ...newTemp, theme: e.target.value })}>
                  {THEME_OPTIONS.map((theme) => (<option key={theme} value={theme}>{theme}</option>))}
                </Select>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
              <div>
                <label className="block text-slate-700 mb-1">Brief Description</label>
                <Input placeholder="What this scenario tests." value={newTemp.description} onChange={(e) => setNewTemp({ ...newTemp, description: e.target.value })} />
              </div>
              <div>
                <label className="block text-slate-700 mb-1">Template Header Image / Icon</label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="template-image-file" />
                    <label htmlFor="template-image-file" className="flex items-center justify-center gap-1.5 p-2 border border-dashed border-slate-300 rounded-md cursor-pointer hover:bg-slate-50 transition-colors bg-white font-medium text-slate-600">
                      {uploading ? <RefreshCw className="h-4 w-4 animate-spin text-primary" /> : <Upload className="h-4 w-4 text-slate-400" />}
                      {uploading ? 'Uploading...' : 'Upload Image'}
                    </label>
                  </div>
                  {imagePreview && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`${API_BASE}${imagePreview}`} alt="Preview" className="w-10 h-10 object-cover rounded border border-slate-200 shrink-0" />
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 mb-1">Email Subject Header</label>
              <Input required placeholder="e.g. Action needed: verify your account" value={newTemp.subject} onChange={(e) => setNewTemp({ ...newTemp, subject: e.target.value })} />
            </div>

            <div>
              <label className="block text-slate-700 mb-1">Email Body Content</label>
              <VisualTemplateEditor
                value={newTemp.body}
                onChange={(body) => setNewTemp((prev) => ({ ...prev, body }))}
                resetKey={createEditorKey}
                enableQr={isQr}
              />
              {isQr && <p className="text-[10px] text-slate-400 mt-1 font-normal">Use the QR button in the toolbar to place the scannable code; it is unique per recipient when sent.</p>}
            </div>

            <DialogFooter>
              <Button type="button" variant="ghost" size="sm" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">Save Template</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
