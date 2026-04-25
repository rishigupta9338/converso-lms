import { PricingTable } from '@clerk/nextjs';

const SubscriptionPage = () => {
  return (
    <main>
      <section className="flex flex-col gap-3 animate-fade-in-up">
        <h1 className="text-4xl max-sm:text-3xl font-bold leading-tight">
          Choose Your{' '}
          <span style={{
            background: 'linear-gradient(135deg, #fe5933, #6c5ce7)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>Plan</span>
        </h1>
        <p className="hero-subtitle">
          Unlock more companions, unlimited sessions, and premium voice options.
          Choose the plan that matches your learning goals.
        </p>
      </section>

      <section className="w-full animate-fade-in-up animation-delay-200">
        <PricingTable />
      </section>
    </main>
  );
};

export default SubscriptionPage;