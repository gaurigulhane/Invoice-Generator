import { useFieldArray, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useMemo } from 'react';

const schema = yup.object({
  clientId: yup.string().required('Client is required'),
  issueDate: yup.date().required('Issue date is required'),
  dueDate: yup
    .date()
    .min(yup.ref('issueDate'), 'Due date must be after issue date')
    .required('Due date is required'),
  status: yup.string().oneOf(['draft', 'sent', 'paid', 'overdue']).required(),
  taxRate: yup.number().min(0).default(0),
  discountAmount: yup.number().min(0).default(0),
  currency: yup.string().required(),
  items: yup
    .array()
    .of(
      yup.object({
        description: yup.string().required('Item description is required'),
        quantity: yup.number().min(1, 'Quantity must be at least 1').required(),
        unitPrice: yup.number().min(0, 'Unit price cannot be negative').required(),
      })
    )
    .min(1, 'At least one item is required'),
});

const InvoiceForm = ({ clients, defaultValues, onSubmit }) => {
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      clientId: defaultValues?.client?._id || defaultValues?.clientId || '',
      issueDate: defaultValues?.issueDate ? defaultValues.issueDate.split('T')[0] : '',
      dueDate: defaultValues?.dueDate ? defaultValues.dueDate.split('T')[0] : '',
      status: defaultValues?.status || 'draft',
      taxRate: defaultValues?.taxRate ?? 0,
      discountAmount: defaultValues?.discountAmount ?? 0,
      currency: defaultValues?.currency || 'INR',
      notes: defaultValues?.notes || '',
      terms: defaultValues?.terms || '',
      items:
        defaultValues?.items?.map((item) => ({
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })) || [
          {
            description: '',
            quantity: 1,
            unitPrice: 0,
          },
        ],
    },
    resolver: yupResolver(schema),
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const items = watch('items');
  const taxRate = Number(watch('taxRate')) || 0;
  const discountAmount = Number(watch('discountAmount')) || 0;

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0), 0);
    const taxAmount = Number(((subtotal * taxRate) / 100).toFixed(2));
    const total = Number((subtotal + taxAmount - discountAmount).toFixed(2));

    return { subtotal, taxAmount, total };
  }, [items, taxRate, discountAmount]);

  return (
    <form className="form-card" onSubmit={handleSubmit(onSubmit)}>
      <div className="form-grid">
        <label className="form-field">
          <span>Client</span>
          <select {...register('clientId')}>
            <option value="">Select client</option>
            {clients.map((client) => (
              <option key={client._id} value={client._id}>
                {client.name} {client.companyName ? `(${client.companyName})` : ''}
              </option>
            ))}
          </select>
          {errors.clientId && <span className="form-error">{errors.clientId.message}</span>}
        </label>

        <label className="form-field">
          <span>Issue Date</span>
          <input type="date" {...register('issueDate')} />
          {errors.issueDate && <span className="form-error">{errors.issueDate.message}</span>}
        </label>

        <label className="form-field">
          <span>Due Date</span>
          <input type="date" {...register('dueDate')} />
          {errors.dueDate && <span className="form-error">{errors.dueDate.message}</span>}
        </label>

        <label className="form-field">
          <span>Status</span>
          <select {...register('status')}>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
          </select>
        </label>

        <label className="form-field">
          <span>Tax Rate (%)</span>
          <input type="number" step="0.01" min="0" {...register('taxRate')} />
        </label>

        <label className="form-field">
          <span>Discount Amount</span>
          <input type="number" step="0.01" min="0" {...register('discountAmount')} />
        </label>

        <label className="form-field">
          <span>Currency</span>
          <input type="text" maxLength={3} {...register('currency')} />
        </label>
      </div>

      <section className="item-section">
        <header className="section-header">
          <h3>Line Items</h3>
          <button
            type="button"
            className="button button--secondary"
            onClick={() => append({ description: '', quantity: 1, unitPrice: 0 })}
          >
            Add Item
          </button>
        </header>

        {fields.map((field, index) => (
          <div key={field.id} className="item-row">
            <label className="form-field form-field--wide">
              <span>Description</span>
              <input type="text" {...register(`items.${index}.description`)} placeholder="Service or product description" />
              {errors.items?.[index]?.description && (
                <span className="form-error">{errors.items[index].description?.message}</span>
              )}
            </label>
            <label className="form-field">
              <span>Quantity</span>
              <input type="number" min="1" step="1" {...register(`items.${index}.quantity`)} />
              {errors.items?.[index]?.quantity && <span className="form-error">{errors.items[index].quantity?.message}</span>}
            </label>
            <label className="form-field">
              <span>Unit Price</span>
              <input type="number" min="0" step="0.01" {...register(`items.${index}.unitPrice`)} />
              {errors.items?.[index]?.unitPrice && <span className="form-error">{errors.items[index].unitPrice?.message}</span>}
            </label>
            <button type="button" className="item-row__remove" onClick={() => remove(index)}>
              ×
            </button>
          </div>
        ))}
      </section>

      <label className="form-field form-field--wide">
        <span>Notes</span>
        <textarea rows="2" {...register('notes')} placeholder="Additional notes for the client" />
      </label>

      <label className="form-field form-field--wide">
        <span>Terms</span>
        <textarea rows="2" {...register('terms')} placeholder="Payment terms or policies" />
      </label>

      <div className="summary-panel">
        <h3>Summary</h3>
        <p>
          Subtotal: <strong>₹{totals.subtotal.toFixed(2)}</strong>
        </p>
        <p>
          Tax: <strong>₹{totals.taxAmount.toFixed(2)}</strong>
        </p>
        <p>
          Discount: <strong>₹{discountAmount.toFixed(2)}</strong>
        </p>
        <p className="summary-panel__total">
          Total Due: <strong>₹{totals.total.toFixed(2)}</strong>
        </p>
      </div>

      <div className="form-actions">
        <button type="submit" className="button" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save Invoice'}
        </button>
      </div>
    </form>
  );
};

export default InvoiceForm;

