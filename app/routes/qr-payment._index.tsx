import { useFetcher, useLoaderData, useSearchParams } from 'react-router';
import { ActionFunctionArgs, redirect } from 'react-router';
import { ReactNode, useRef, useState } from 'react';
import { ImageUp, QrCode, ScanLine, X } from 'lucide-react';
import { Alert, Button, EmptyState, formatMoney } from '~/components/ds';
import { publicBackendUrl } from '~/env.server';
import { Asset } from '~/generated/graphql';
import { addQrPaymentProof } from '~/providers/checkout/checkout';
import { cn } from '~/lib/utils';

export async function loader() {
  return { qrPaymentUrl: publicBackendUrl('/qr-payment/upload') };
}

export async function action({ request }: ActionFunctionArgs) {
  // const body = await request.formData();
  const formData = await request.formData();

  const assetId = String(formData.get('assetId'));
  const orderCode = String(formData.get('orderCode'));

  if (!assetId || !orderCode) {
    return { error: 'AssetId or Order code is invalid.' };
  }

  if (assetId && orderCode) {
    const res = await addQrPaymentProof(assetId, orderCode);
    if (res.addQrPaymentProof.success) {
      return redirect('/checkout/confirmation/' + orderCode);
    }
  }

  return {
    error:
      'An issue on the server occured. Please contact support if you already have made the payment.',
  };
}

export default function QRPayment() {
  const { qrPaymentUrl } = useLoaderData<typeof loader>();
  // The proof is posted with a fetcher, so its errors arrive on fetcher.data (not useActionData).
  const fetcher = useFetcher<typeof action>();
  const { submit, state } = fetcher;
  const actionError = fetcher.data && 'error' in fetcher.data ? fetcher.data.error : undefined;

  const [searchParams] = useSearchParams();

  const encodedImageUrl = searchParams.get('imageUrl') || '';
  // Decode the image URL from search params
  const decodedImageUrl = decodeURIComponent(encodedImageUrl);

  const orderCode = searchParams.get('orderCode') || '';

  const totalFromSearchParams = searchParams.get('total') || 0;
  const total = Number(totalFromSearchParams) || 0;

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  /** Handles both file selection from input and drag-and-drop. */
  const processFile = (selectedFile: File | undefined) => {
    if (selectedFile) {
      if (!selectedFile.type.startsWith('image/')) {
        setError('File must be an image.');
        return;
      }
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setError(null);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFile(e.target.files?.[0]);
  };

  const handleDragOver = (e: React.DragEvent<HTMLElement>) => {
    e.preventDefault(); // Necessary to allow a drop
    e.stopPropagation();
    setDragging(true);
  };

  const handleDrop = (e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    processFile(e.dataTransfer.files?.[0]);
  };

  const handleRemoveImage = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setFile(null);
    setPreview(null);
    setError(null);
    // Reset the file input value so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please upload an image first.');
      return;
    }
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      setLoading(true);

      const response = await fetch(qrPaymentUrl, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        setError(
          'Failed to upload image. Please try again or contact support.',
        );
        return;
      }

      const data: Asset = await response.json();

      if (data.id) {
        submit(
          {
            assetId: data.id,
            orderCode,
          },
          { method: 'POST' },
        );
      }
    } catch (err) {
      console.error('Upload Error:', err);
      setError(
        'Failed to add proof for payment. This might be due to network issues. Please contact us if you have already paid.',
      );
    } finally {
      setLoading(false);
    }
  };

  if (!qrPaymentUrl) {
    return <ErrorBlock>QR Payment URL not found</ErrorBlock>;
  }

  if (!decodedImageUrl) {
    return <ErrorBlock>Image URL not found</ErrorBlock>;
  }

  if (!orderCode) {
    return <ErrorBlock>Order Code not found</ErrorBlock>;
  }

  const busy = loading || state !== 'idle';

  return (
    <div className="bg-ink-25 font-text text-ink-900 antialiased">
      <div className="border-b border-ink-100 bg-white">
        <div className="container py-6 sm:py-8">
          <p className="text-micro uppercase text-flame-600">QR payment</p>
          <h1 className="mt-1 font-display text-display-lg text-ink-950">Scan, pay, then upload</h1>
          <p className="mt-2 text-body text-ink-600">
            Order <span className="ds-tabular font-semibold text-ink-900">{orderCode}</span>
          </p>
        </div>
      </div>

      <div className="container grid gap-6 py-6 sm:py-10 lg:grid-cols-2 lg:gap-8">
        <section className="rounded-card bg-white p-5 shadow-e1 ring-1 ring-ink-100 sm:p-7">
          <StepTitle index={1} icon={<ScanLine />}>Scan this QR to pay</StepTitle>
          <div className="mt-5 rounded-card bg-brand-950 p-5 text-center text-white">
            <p className="text-small text-brand-200">Amount to pay</p>
            <p className="ds-tabular mt-1 font-display text-display-lg">{formatMoney(total, 'NPR')}</p>
          </div>
          <div className="mx-auto mt-5 w-full max-w-[300px] rounded-card bg-white p-3 shadow-e2 ring-1 ring-ink-100">
            <img
              src={decodedImageUrl}
              alt={`QR code to pay for order ${orderCode}`}
              className="aspect-square w-full object-contain"
              height={300}
              width={300}
            />
          </div>
          <p className="mt-4 text-center text-small text-ink-500">
            Open your banking or wallet app and scan the code to pay the exact amount.
          </p>
        </section>

        <section className="rounded-card bg-white p-5 shadow-e1 ring-1 ring-ink-100 sm:p-7 lg:self-start">
          <StepTitle index={2} icon={<ImageUp />}>Upload your payment screenshot</StepTitle>
          <div className="mt-5">
            {preview ? (
              <div className="relative animate-rise overflow-hidden rounded-card bg-ink-50 ring-1 ring-success-500">
                <img
                  src={preview}
                  alt="Payment screenshot preview"
                  className="max-h-80 w-full object-contain"
                />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  aria-label="Remove image"
                  className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-ink-700 shadow-e2 transition-colors hover:bg-danger-50 hover:text-danger-600 focus-visible:outline-none focus-visible:shadow-focus"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onDragOver={handleDragOver}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  'flex w-full flex-col items-center justify-center rounded-card border-2 border-dashed px-6 py-10 text-center transition-colors duration-base focus-visible:outline-none focus-visible:shadow-focus',
                  dragging ? 'border-brand-500 bg-brand-50/60' : 'border-ink-200 hover:border-brand-400 hover:bg-ink-25',
                )}
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                  <ImageUp className="h-6 w-6" />
                </span>
                <span className="mt-3 text-body font-semibold text-ink-900">
                  Tap to choose a screenshot
                </span>
                <span className="mt-1 hidden text-small text-ink-500 sm:block">or drag and drop it here</span>
                <span className="mt-1 text-small text-ink-500">PNG, JPG, or JPEG (Max 5MB)</span>
              </button>
            )}

            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
              aria-label="Payment screenshot"
            />
          </div>

          {(error || actionError) && (
            <div className="mt-4">
              <Alert tone="danger" title="We couldn't add your payment proof">
                {error || actionError}
              </Alert>
            </div>
          )}

          <Button
            type="button"
            size="lg"
            block
            className="mt-5"
            onClick={handleUpload}
            disabled={!file}
            loading={busy}
          >
            Submit payment proof
          </Button>
        </section>
      </div>
    </div>
  );
}

function StepTitle({ index, icon, children }: { index: number; icon: ReactNode; children: ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 font-display text-title text-ink-950">
      <span className="ds-tabular flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-700 text-small font-bold text-white">
        {index}
      </span>
      {children}
      <span className="ml-auto text-ink-400 [&_svg]:h-5 [&_svg]:w-5" aria-hidden="true">
        {icon}
      </span>
    </h2>
  );
}

function ErrorBlock({ children }: { children: ReactNode }) {
  return (
    <div className="container py-12">
      <div className="rounded-card bg-white shadow-e1 ring-1 ring-ink-100">
        <EmptyState icon={<QrCode />} title="This payment link isn't complete">
          {children}. Please go back to checkout and try again.
        </EmptyState>
      </div>
    </div>
  );
}
