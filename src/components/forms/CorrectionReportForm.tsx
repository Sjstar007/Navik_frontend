'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { submitCorrectionReport } from '@/lib/opportunities-service';

const correctionSchema = z.object({
  opportunitySlug: z.string().trim().max(200).optional(),
  reportText: z
    .string()
    .trim()
    .min(15, 'Please describe the discrepancy in at least 15 characters.')
    .max(2000, 'Description must be 2000 characters or fewer.'),
  sourceUrl: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || /^https?:\/\/.+/i.test(val), {
      message: 'Please enter a valid official URL starting with http:// or https://.',
    }),
  contactEmail: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || z.string().email().safeParse(val).success, {
      message: 'Please enter a valid email address or leave this field blank.',
    }),
});

type CorrectionFormValues = z.infer<typeof correctionSchema>;

interface CorrectionReportFormProps {
  defaultOpportunitySlug?: string;
}

export function CorrectionReportForm({ defaultOpportunitySlug = '' }: CorrectionReportFormProps) {
  const [submitState, setSubmitState] = useState<{
    type: 'idle' | 'success' | 'error';
    message: string;
  }>({ type: 'idle', message: '' });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CorrectionFormValues>({
    resolver: zodResolver(correctionSchema),
    mode: 'onBlur',
    defaultValues: {
      opportunitySlug: defaultOpportunitySlug,
      reportText: '',
      sourceUrl: '',
      contactEmail: '',
    },
  });

  const onSubmit = async (values: CorrectionFormValues) => {
    setSubmitState({ type: 'idle', message: '' });
    try {
      const result = await submitCorrectionReport({
        opportunitySlug: values.opportunitySlug || undefined,
        reportText: values.reportText,
        sourceUrl: values.sourceUrl || undefined,
        contactEmail: values.contactEmail || undefined,
      });
      setSubmitState({ type: 'success', message: result.message });
      reset({
        opportunitySlug: defaultOpportunitySlug,
        reportText: '',
        sourceUrl: '',
        contactEmail: '',
      });
    } catch (error) {
      setSubmitState({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Unable to submit report right now. Please try again later.',
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-labelledby="correction-form-heading"
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
    >
      <div>
        <h2 id="correction-form-heading" className="text-lg font-bold text-slate-900">
          Report a Correction or Broken Official Link
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Do not include passwords, roll numbers, date of birth, or personal identity documents.
        </p>
      </div>

      {submitState.type !== 'idle' ? (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-lg border p-4 text-sm ${
            submitState.type === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
              : 'border-rose-300 bg-rose-50 text-rose-950'
          }`}
        >
          {submitState.message}
        </div>
      ) : null}

      <div>
        <label htmlFor="corr-slug" className="block text-sm font-semibold text-slate-800">
          Opportunity Slug or Title (Optional)
        </label>
        <input
          id="corr-slug"
          type="text"
          {...register('opportunitySlug')}
          aria-describedby="corr-slug-help"
          className="mt-1.5 min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-base text-slate-900"
        />
        <p id="corr-slug-help" className="mt-1 text-xs text-slate-600">
          Helps our reviewers locate the exact page faster.
        </p>
      </div>

      <div>
        <label htmlFor="corr-report" className="block text-sm font-semibold text-slate-800">
          What needs to be corrected? <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="corr-report"
          rows={4}
          required
          aria-required="true"
          aria-invalid={errors.reportText ? 'true' : undefined}
          aria-describedby={errors.reportText ? 'corr-report-error' : 'corr-report-help'}
          {...register('reportText')}
          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-3.5 text-base text-slate-900"
        />
        <p id="corr-report-help" className="mt-1 text-xs text-slate-600">
          Specify the field (e.g. closing date, fee, official link) and what the official notice
          states.
        </p>
        {errors.reportText ? (
          <p
            id="corr-report-error"
            role="alert"
            className="mt-1 text-xs font-semibold text-rose-700"
          >
            {errors.reportText.message}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="corr-source-url" className="block text-sm font-semibold text-slate-800">
          Official Source / Corrigendum URL (Optional)
        </label>
        <input
          id="corr-source-url"
          type="url"
          inputMode="url"
          autoComplete="url"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={errors.sourceUrl ? 'true' : undefined}
          aria-describedby={errors.sourceUrl ? 'corr-source-error' : undefined}
          {...register('sourceUrl')}
          placeholder="https://..."
          className="mt-1.5 min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-base text-slate-900"
        />
        {errors.sourceUrl ? (
          <p
            id="corr-source-error"
            role="alert"
            className="mt-1 text-xs font-semibold text-rose-700"
          >
            {errors.sourceUrl.message}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="corr-email" className="block text-sm font-semibold text-slate-800">
          Contact Email (Optional)
        </label>
        <input
          id="corr-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={errors.contactEmail ? 'true' : undefined}
          aria-describedby={errors.contactEmail ? 'corr-email-error' : 'corr-email-help'}
          {...register('contactEmail')}
          className="mt-1.5 min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-base text-slate-900"
        />
        <p id="corr-email-help" className="mt-1 text-xs text-slate-600">
          Optional — provide only if you would like a resolution follow-up.
        </p>
        {errors.contactEmail ? (
          <p
            id="corr-email-error"
            role="alert"
            className="mt-1 text-xs font-semibold text-rose-700"
          >
            {errors.contactEmail.message}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex min-h-12 items-center justify-center rounded-lg bg-blue-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? 'Submitting Report...' : 'Submit Correction Report'}
      </button>
    </form>
  );
}
