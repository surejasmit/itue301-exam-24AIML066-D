import { useState } from 'react';
import Input from '../ui/Input';
import Button from '../ui/Button';

const INITIAL_VALUES = {
  title: '',
  category: 'General',
  status: 'active',
  description: '',
};

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'pending', label: 'Pending' },
  { value: 'archived', label: 'Archived' },
];

function ResourceForm({
  initialData = null,
  onSubmit,
  onCancel,
  submitting = false,
  resourceLabel = 'Item',
}) {
  const [formData, setFormData] = useState(() =>
    initialData
      ? {
          title: initialData.title || '',
          category: initialData.category || 'General',
          status: initialData.status || 'active',
          description: initialData.description || '',
        }
      : INITIAL_VALUES
  );
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.title.trim()) {
      errors.title = 'Title is required.';
    } else if (formData.title.trim().length > 150) {
      errors.title = 'Title must be 150 characters or fewer.';
    }

    if (!formData.category.trim()) {
      errors.category = 'Category is required.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    await onSubmit({
      title: formData.title.trim(),
      category: formData.category.trim(),
      status: formData.status,
      description: formData.description.trim(),
    });

    if (!initialData) {
      setFormData(INITIAL_VALUES);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="stack-md" noValidate>
      <div className="form-grid">
        <Input
          label="Title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder={`Enter ${resourceLabel.toLowerCase()} title`}
          error={fieldErrors.title}
          required
        />

        <Input
          label="Category"
          name="category"
          value={formData.category}
          onChange={handleChange}
          placeholder="e.g. General, Core, Priority"
          error={fieldErrors.category}
          required
        />

        <Input
          label="Status"
          name="status"
          as="select"
          value={formData.status}
          onChange={handleChange}
          options={STATUS_OPTIONS}
        />
      </div>

      <Input
        label="Description"
        name="description"
        as="textarea"
        value={formData.description}
        onChange={handleChange}
        placeholder="Enter optional description or notes"
      />

      <div className="flex-row">
        <Button type="submit" variant="primary" loading={submitting}>
          {initialData ? `Update ${resourceLabel}` : `Create ${resourceLabel}`}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

export default ResourceForm;
