import { useState } from "react";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

export function WaitlistForm() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = e.currentTarget;
    const formData = new FormData(form);
    
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const interest = formData.get('interest') as string;
    const message = formData.get('message') as string;

    // Validate required fields
    if (!name || !email || !interest) {
      setError('Please fill in all required fields.');
      setLoading(false);
      return;
    }

    try {
      const { error: insertError } = await supabase()
        .from('waitlist')
        .insert({
          name,
          email,
          interest,
          message: message || null,
        } as any);

      if (insertError) {
        console.error('Supabase error:', insertError);
        // Check for unique constraint violation (duplicate email)
        if (insertError.code === '23505') {
          setError("You're already on the waitlist.");
        } else {
          setError('Something went wrong. Please try again.');
        }
        setLoading(false);
        return;
      }

      setSubmitted(true);
    } catch (err) {
      console.error('Form submission error:', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const closeSuccessModal = () => {
    setSubmitted(false);
  };

  return (
    <>
      {submitted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={closeSuccessModal}
          />
          <div className="relative bg-background border border-border p-8 md:p-12 max-w-md w-full animate-in zoom-in duration-300 slide-in-from-bottom-4">
            <button
              onClick={closeSuccessModal}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-signal/10 animate-in zoom-in duration-500 delay-75">
                <svg
                  className="h-10 w-10 text-signal animate-in spin-in duration-500 delay-150"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.5 12.75l6 6 9-13.5"
                  />
                </svg>
              </div>
              <h3 className="display-md mb-3 animate-in fade-in slide-in-from-bottom-2 duration-500 delay-200">
                You're on the list.
              </h3>
              <p className="text-muted-foreground animate-in fade-in slide-in-from-bottom-2 duration-500 delay-300">
                We'll reach out when Minutes is ready for your institution.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="border border-border bg-background p-8 md:p-12">
        <div className="mb-8">
          <h3 className="display-md mb-3">Join the Minutes waitlist</h3>
          <p className="text-muted-foreground">
            Be among the first to bring academic intelligence to your department.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 border border-red-500/50 bg-red-500/10 rounded-md">
            <p className="text-sm text-red-500">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-medium">
                NAME
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                className="w-full border border-border bg-transparent px-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-signal focus:outline-none"
                placeholder="Your name"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium">
                EMAIL
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                className="w-full border border-border bg-transparent px-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-signal focus:outline-none"
                placeholder="you@institution.edu"
              />
            </div>
          </div>

          <div>
            <label htmlFor="interest" className="mb-2 block text-sm font-medium">
              I'M INTERESTED IN
            </label>
            <select
              id="interest"
              name="interest"
              required
              className="w-full border border-border bg-background px-4 py-3 text-foreground focus:border-signal focus:outline-none"
            >
              <option value="">Select an option</option>
              <option value="access">Early Access</option>
              <option value="partnership">Partnership</option>
              <option value="press">Press / Media</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label htmlFor="message" className="mb-2 block text-sm font-medium">
              MESSAGE
            </label>
            <textarea
              id="message"
              name="message"
              rows={4}
              className="w-full border border-border bg-transparent px-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-signal focus:outline-none resize-none"
              placeholder="Tell us about your institution and use case..."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={cn(
              "btn-base btn-solid w-full relative overflow-hidden",
              loading && "opacity-50 cursor-not-allowed"
            )}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg
                  className="h-4 w-4 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Joining...
              </span>
            ) : (
              "Join Waitlist"
            )}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-border">
          <p className="mb-4 text-sm font-medium text-muted-foreground">DIRECT</p>
          <div className="space-y-3">
            <a
              href="mailto:audaxitytechnologies@gmail.com"
              className="block text-foreground hover:text-signal transition-colors"
            >
              audaxitytechnologies@gmail.com
            </a>
            <div className="flex gap-4">
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-signal transition-colors"
              >
                LinkedIn
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-signal transition-colors"
              >
                GitHub
              </a>
            </div>
          </div>
          <p className="mt-6 text-sm text-muted-foreground">
            Audaxity Technologies. Making messy human knowledge actionable.
          </p>
        </div>
      </div>
    </>
  );
}
