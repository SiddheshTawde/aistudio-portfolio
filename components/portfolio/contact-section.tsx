'use client';

import * as React from 'react';
import { useMutation } from '@tanstack/react-query';
import { Check, CheckCircle2, Copy, Send } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { submitContactMessage } from '@/lib/api/contact';
import { PROFILE } from '@/lib/resume-data';
import { contactPayloadSchema } from '@/lib/validation';
import { usePreferencesStore } from '@/stores/use-preferences-store';
import type { ContactConfirmation } from '@/lib/types';

export function ContactSection() {
  const roleFocus = usePreferencesStore((state) => state.roleFocus);

  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [subject, setSubject] = React.useState('');
  const [message, setMessage] = React.useState('');
  const [formError, setFormError] = React.useState<string | null>(null);
  const [confirmation, setConfirmation] =
    React.useState<ContactConfirmation | null>(null);
  const [copiedEmail, setCopiedEmail] = React.useState(false);

  const mutation = useMutation({
    mutationFn: submitContactMessage,
    onSuccess: (result) => {
      setConfirmation(result);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setFormError(null);
      toast.success('Your message has been saved.');
    },
    onError: (err: Error) => {
      setFormError(err.message);
    },
  });

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      toast.success('Email address copied.');
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      toast.error(`Email: ${PROFILE.email}`);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const validated = contactPayloadSchema.safeParse({
      name,
      email,
      subject,
      message,
      roleFocus,
    });

    if (!validated.success) {
      setFormError(
        validated.error.issues[0]?.message ??
          'Please check the form fields and try again.'
      );
      return;
    }

    mutation.mutate(validated.data);
  };

  return (
    <section
      id="contact"
      className="border-t border-border py-20 lg:py-24 no-print"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left column: Direct contact channels */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-5">
            <div className="flex flex-col gap-4">
              <h2 className="font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl [text-wrap:balance]">
                Let’s talk about your next platform or team
              </h2>
              <p className="text-[15px] leading-relaxed text-muted-foreground">
                Open to senior front-end, full-stack, and applied AI engineering
                opportunities. Send a message here or reach out directly using
                any channel below.
              </p>
            </div>

            <div className="flex flex-col divide-y divide-border border-t border-b border-border text-sm">
              <div className="flex items-center justify-between gap-4 py-3.5">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-xs text-muted-foreground">Email</span>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="font-medium text-foreground truncate hover:text-primary transition-colors"
                  >
                    {PROFILE.email}
                  </a>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="text-muted-foreground hover:text-foreground"
                >
                  {copiedEmail ? (
                    <Check className="size-4" />
                  ) : (
                    <Copy className="size-4" />
                  )}
                </Button>
              </div>

              <div className="flex flex-col gap-0.5 py-3.5">
                <span className="text-xs text-muted-foreground">Phone</span>
                <a
                  href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
                  className="font-mono text-sm text-foreground tabular-nums hover:text-primary transition-colors"
                >
                  {PROFILE.phone}
                </a>
              </div>

              <div className="flex flex-col gap-0.5 py-3.5">
                <span className="text-xs text-muted-foreground">Location</span>
                <span className="text-foreground">{PROFILE.location}</span>
              </div>

              <div className="flex flex-col gap-0.5 py-3.5">
                <span className="text-xs text-muted-foreground">Profiles</span>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-foreground">
                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-primary underline-offset-4 hover:underline transition-colors"
                  >
                    {PROFILE.linkedinLabel}
                  </a>
                  <span className="text-border" aria-hidden="true">
                    ·
                  </span>
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-primary underline-offset-4 hover:underline transition-colors"
                  >
                    {PROFILE.githubLabel}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Inquiry form or confirmation screen */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
              {confirmation ? (
                <div className="flex flex-col items-start gap-4 py-8">
                  <CheckCircle2 className="size-8 text-primary" />
                  <h3 className="font-serif text-2xl font-medium tracking-tight text-foreground">
                    Message received, {confirmation.name}
                  </h3>
                  <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
                    Thank you for reaching out. Your inquiry has been saved
                    safely on {new Date(confirmation.createdAt).toLocaleString()}
                    . For urgent conversations, you can also email{' '}
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="text-foreground underline underline-offset-4"
                    >
                      {PROFILE.email}
                    </a>{' '}
                    directly.
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => setConfirmation(null)}
                    className="mt-2"
                  >
                    Send another message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div className="border-b border-border pb-4">
                    <h3 className="font-serif text-xl font-medium text-foreground">
                      Send a message
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="contact-name">Your name</Label>
                      <Input
                        id="contact-name"
                        placeholder="Jane Doe"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={mutation.isPending}
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <Label htmlFor="contact-email">Work email</Label>
                      <Input
                        id="contact-email"
                        type="email"
                        placeholder="jane@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={mutation.isPending}
                        required
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="contact-subject">Subject or role</Label>
                    <Input
                      id="contact-subject"
                      placeholder="e.g. Staff Front-End Engineer conversation"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      disabled={mutation.isPending}
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="contact-message">Message</Label>
                    <Textarea
                      id="contact-message"
                      rows={5}
                      placeholder="Share a quick note about the role, project scope, or timeline."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      disabled={mutation.isPending}
                      required
                    />
                  </div>

                  {formError && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-destructive"
                    >
                      {formError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <p className="text-xs text-muted-foreground">
                      Delivered directly to Siddhesh.
                    </p>
                    <Button type="submit" disabled={mutation.isPending}>
                      <Send className="size-4" />
                      <span>
                        {mutation.isPending ? 'Sending...' : 'Send message'}
                      </span>
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
