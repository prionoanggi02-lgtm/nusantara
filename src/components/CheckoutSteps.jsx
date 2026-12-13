export default function CheckoutSteps({ currentStep = 1 }) {
  const steps = [
    { num: 1, title: 'Data & Kursi' },
    { num: 2, title: 'Pembayaran VA / QRIS' },
    { num: 3, title: 'Verifikasi Otomatis' },
    { num: 4, title: 'E-Ticket Terbit' },
  ];

  return (
    <div className="bg-white border-b border-slate-200 py-6 px-4">
      <div className="stepper-container max-w-3xl mx-auto">
        {steps.map((step) => {
          const isCompleted = step.num < currentStep;
          const isActive = step.num === currentStep;
          return (
            <div
              key={step.num}
              className={`step-item ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
            >
              <div className="step-circle">{isCompleted ? '✓' : step.num}</div>
              <span className="step-title">{step.title}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
