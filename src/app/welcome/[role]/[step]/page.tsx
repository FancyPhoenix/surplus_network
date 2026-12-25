import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StepHeading } from "@/components/onboarding/step-heading";
import { findStep, onboarding, stepHref } from "@/lib/onboarding";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";
const primaryClasses = `flex min-h-12.5 w-full items-center justify-center rounded-btn bg-brand-600 px-4 text-center text-button text-white hover:bg-brand-700 ${focusClasses}`;

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.entries(onboarding).flatMap(([role, { steps }]) =>
    steps.map((_, index) => ({ role, step: String(index + 1) })),
  );
}

export async function generateMetadata({ params }: PageProps<"/welcome/[role]/[step]">): Promise<Metadata> {
  const { role, step } = await params;
  const found = findStep(role, step);
  return { title: `${found?.step.title ?? "Welcome"} | Surplus Network` };
}

/** One step per address, so the browser's Back button goes back a step. */
export default async function OnboardingStepPage({ params }: PageProps<"/welcome/[role]/[step]">) {
  const { role: roleParam, step: stepParam } = await params;
  const found = findStep(roleParam, stepParam);
  if (!found) notFound();

  const { role, flow, number, step } = found;
  const total = flow.steps.length;
  const isLast = number === total;
  const Icon = step.icon;

  return (
    <>
      <div className="flex items-center justify-between">
        <Link
          href={number === 1 ? "/welcome" : stepHref(role, number - 1)}
          aria-label="Back"
          className={`-ml-2.5 flex size-11 items-center justify-center rounded-full text-ink-900 hover:bg-ink-100 ${focusClasses}`}
        >
          <ChevronLeft aria-hidden="true" className="size-5" />
        </Link>
        {!isLast && (
          <Link
            href={flow.skipTo}
            prefetch={false}
            className={`-mr-3 flex min-h-11 items-center rounded-xl px-3 text-body font-bold text-ink-600 hover:bg-ink-100 hover:text-ink-900 ${focusClasses}`}
          >
            Skip
          </Link>
        )}
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-8 text-center">
        <span className="mb-4 flex size-32 items-center justify-center rounded-full bg-brand-100 text-brand-600">
          {typeof Icon === "string" ? (
            <Image src={Icon} alt="" width={56} height={56} />
          ) : (
            <Icon aria-hidden="true" className="size-14" />
          )}
        </span>
        <StepHeading key={`${role}-${number}`}>{step.title}</StepHeading>
        <p className="max-w-[38ch] text-body-lg font-medium text-ink-600">{step.body}</p>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex justify-center gap-2 pb-3">
          <span className="sr-only">
            Step {number} of {total}
          </span>
          {flow.steps.map(({ title }, index) => (
            <span
              key={title}
              aria-hidden="true"
              className={`h-2 rounded-full ${index + 1 === number ? "w-6 bg-brand-600" : "w-2 bg-ink-200"}`}
            />
          ))}
        </div>
        {isLast ? (
          <>
            <Link href={flow.finish.href} prefetch={false} className={primaryClasses}>
              {flow.finish.label}
            </Link>
            <Link
              href={flow.other.href}
              className={`flex min-h-12.5 w-full items-center justify-center rounded-btn border-[1.5px] border-ink-200 bg-white px-4 text-center text-body-lg font-bold text-ink-900 hover:bg-ink-100 ${focusClasses}`}
            >
              {flow.other.label}
            </Link>
          </>
        ) : (
          <Link href={stepHref(role, number + 1)} className={primaryClasses}>
            Next
          </Link>
        )}
      </div>
    </>
  );
}
