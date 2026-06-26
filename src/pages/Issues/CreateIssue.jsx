import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import toast from 'react-hot-toast';
import issueService from '@services/issueService';
import { villageService, categoryService } from '@services/index';
import { LabeledInput, LabeledTextarea, LabeledSelect } from '@components/ui/FormFields';
import EvidenceUploader from '@components/issues/EvidenceUploader';
import Button from '@components/ui/Button';
import { CategoryBadge } from '@components/ui/Badges';

const STEPS = ['Basic Info', 'Location', 'Evidence', 'Review'];

export default function CreateIssue() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [villages, setVillages]     = useState([]);
  const [categories, setCategories] = useState([]);

  const [form, setForm] = useState({
    title: '', description: '', category: '', village: '',
    address: '', ward: '', landmark: '',
    evidence: [], isAnonymous: false, tags: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    villageService.getVillages({ limit: 100 }).then(r => setVillages(r.data.villages)).catch(() => {});
    categoryService.getCategories().then(r => setCategories(r.data.categories)).catch(() => {});
  }, []);

  const set = (key, value) => setForm(f => ({ ...f, [key]: value }));

  const validateStep = (s) => {
    const e = {};
    if (s === 0) {
      if (form.title.trim().length < 10) e.title = 'Title must be at least 10 characters';
      if (form.description.trim().length < 30) e.description = 'Description must be at least 30 characters';
      if (!form.category) e.category = 'Please select a category';
    }
    if (s === 1) {
      if (!form.village) e.village = 'Please select a village';
      if (form.address.trim().length < 5) e.address = 'Please provide a valid address';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => { if (validateStep(step)) setStep(s => Math.min(s + 1, STEPS.length - 1)); };
  const back = () => setStep(s => Math.max(s - 1, 0));

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        title      : form.title.trim(),
        description: form.description.trim(),
        category   : form.category,
        village    : form.village,
        location   : { address: form.address.trim(), ward: form.ward.trim(), landmark: form.landmark.trim() },
        evidence   : form.evidence,
        isAnonymous: form.isAnonymous,
        tags       : form.tags.split(',').map(t => t.trim()).filter(Boolean).slice(0, 5),
      };
      const res = await issueService.createIssue(payload);
      toast.success('Issue reported successfully!');
      navigate(`/issues/${res.data.issue._id}`);
    } catch (err) {
      toast.error(err.message || 'Could not submit issue. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCategory = categories.find(c => c._id === form.category);
  const selectedVillage  = villages.find(v => v._id === form.village);

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="page-title mb-1">Report an Issue</h1>
      <p className="text-sm text-gray-500 mb-6">Help improve your village — fill in the details below.</p>

      {/* Stepper */}
      <div className="flex items-center mb-8">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center flex-1 last:flex-initial">
            <div className="flex flex-col items-center gap-1.5">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                i < step ? 'bg-brand-600 text-white' : i === step ? 'bg-brand-600 text-white ring-4 ring-brand-100' : 'bg-gray-100 text-gray-400'
              }`}>
                {i < step ? <Check size={15} /> : i + 1}
              </div>
              <span className={`text-[10px] font-medium whitespace-nowrap ${i <= step ? 'text-brand-700' : 'text-gray-400'}`}>{label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-2 mb-4 ${i < step ? 'bg-brand-600' : 'bg-gray-200'}`} />
            )}
          </div>
        ))}
      </div>

      <div className="card p-5 sm:p-6">
        {/* Step 1: Basic Info */}
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-gray-800 mb-1">Step 1 — Basic Information</h2>
            <LabeledInput
              label="Issue Title" required
              placeholder="Brief title describing the issue..."
              hint="10–150 characters"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              error={errors.title}
              maxLength={150}
            />
            <div>
              <label className="label">Category <span className="text-red-500">*</span></label>
              <div className="flex flex-wrap gap-2">
                {categories.map(c => (
                  <button
                    key={c._id}
                    type="button"
                    onClick={() => set('category', c._id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border-2 transition-colors ${
                      form.category === c._id ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    {c.icon} {c.name}
                  </button>
                ))}
              </div>
              {errors.category && <p className="error-msg">⚠ {errors.category}</p>}
            </div>
            <LabeledTextarea
              label="Description" required
              placeholder="Describe the issue in detail — what's happening, since when, and its impact..."
              hint="30–2000 characters"
              rows={5}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              error={errors.description}
              maxLength={2000}
            />
            <LabeledInput
              label="Tags" hint="Comma-separated, optional (max 5)"
              placeholder="road, pothole, school"
              value={form.tags}
              onChange={(e) => set('tags', e.target.value)}
            />
            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
              <input type="checkbox" checked={form.isAnonymous} onChange={(e) => set('isAnonymous', e.target.checked)} className="rounded border-gray-300 text-brand-600 focus:ring-brand-500" />
              Report anonymously (hides your name publicly)
            </label>
          </div>
        )}

        {/* Step 2: Location */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-gray-800 mb-1">Step 2 — Location</h2>
            <LabeledSelect
              label="Village" required
              value={form.village}
              onChange={(e) => set('village', e.target.value)}
              error={errors.village}
            >
              <option value="">Select your village</option>
              {villages.map(v => <option key={v._id} value={v._id}>{v.name}, {v.district}</option>)}
            </LabeledSelect>
            <LabeledInput
              label="Address" required
              placeholder="Street, area, or specific location description"
              value={form.address}
              onChange={(e) => set('address', e.target.value)}
              error={errors.address}
            />
            <div className="grid grid-cols-2 gap-3">
              <LabeledInput
                label="Ward" hint="Optional"
                placeholder="e.g. Ward 3"
                value={form.ward}
                onChange={(e) => set('ward', e.target.value)}
              />
              <LabeledInput
                label="Landmark" hint="Optional"
                placeholder="e.g. Near water tank"
                value={form.landmark}
                onChange={(e) => set('landmark', e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Step 3: Evidence */}
        {step === 2 && (
          <div>
            <h2 className="font-semibold text-gray-800 mb-1">Step 3 — Evidence</h2>
            <p className="text-sm text-gray-500 mb-4">Photos or videos help administrators understand and resolve the issue faster.</p>
            <EvidenceUploader value={form.evidence} onChange={(v) => set('evidence', v)} />
          </div>
        )}

        {/* Step 4: Review */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-gray-800 mb-1">Step 4 — Review & Submit</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 flex-wrap">
                {selectedCategory && <CategoryBadge category={selectedCategory} />}
                {form.isAnonymous && <span className="badge bg-gray-100 text-gray-500">Anonymous</span>}
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-0.5">Title</p>
                <p className="text-gray-800 font-medium">{form.title}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-0.5">Description</p>
                <p className="text-gray-600 whitespace-pre-wrap">{form.description}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-0.5">Location</p>
                <p className="text-gray-600">{form.address}{form.ward && `, ${form.ward}`} — {selectedVillage?.name}</p>
              </div>
              {form.evidence.length > 0 && (
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-1.5">Evidence ({form.evidence.length})</p>
                  <div className="flex gap-2 flex-wrap">
                    {form.evidence.map((f, i) => (
                      <div key={i} className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                        {f.type === 'image' ? <img src={f.url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">🎥</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-6 pt-5 border-t border-gray-100">
          <Button variant="secondary" onClick={back} disabled={step === 0}>Back</Button>
          {step < STEPS.length - 1 ? (
            <Button variant="primary" onClick={next}>Next: {STEPS[step + 1]} →</Button>
          ) : (
            <Button variant="primary" onClick={handleSubmit} loading={submitting}>Submit Issue</Button>
          )}
        </div>
      </div>
    </div>
  );
}
