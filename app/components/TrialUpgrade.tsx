export default function TrialUpgrade({
  requiresPro = false,
}: {
  requiresPro?: boolean;
}) {
  return (
    <section role="status" className="rounded-2xl border border-violet-300 p-5">
      <h3 className="font-bold">You’ve used all 10 signup credits</h3>
      <p className="my-3">
        {requiresPro
          ? "Pro includes this feature, job applications and resume tailoring."
          : "Premium includes resume improvement and cover letters. Pro also includes job applications and resume tailoring."}
      </p>
      <a className="font-bold text-violet-600 underline" href="/premium">
        {requiresPro ? "Explore Pro" : "Compare Premium and Pro"}
      </a>
    </section>
  );
}
