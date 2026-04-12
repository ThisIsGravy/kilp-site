import { Link } from 'react-router-dom'

export default function TermsOfUse() {
  return (
    <div className="min-h-screen bg-surface">
      <nav className="border-b border-border bg-surface/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link to="/" className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl overflow-hidden bg-[#09101E]">
                <img src="/kilp-mark.svg" alt="Kilp logo" className="w-full h-full object-cover scale-[1.38]" width="36" height="36" />
              </div>
              <span className="text-xl font-display font-bold tracking-tight text-text-primary">KILP</span>
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-text-primary mb-2">Terms of Use</h1>
        <p className="text-text-muted text-sm font-mono mb-12">Last updated: 1 April 2026</p>

        <div className="space-y-10 text-text-secondary text-sm leading-relaxed">
          <Section title="1. Agreement">
            <p>
              These Terms of Use (&quot;Terms&quot;) govern your access to and use of the Kilp
              compliance middleware service, APIs, Developer Sandbox, and website (collectively,
              the &quot;Service&quot;) provided by Kilp O&Uuml;, a company registered in Tallinn,
              Estonia (&quot;Kilp&quot;, &quot;we&quot;, &quot;us&quot;). By accessing or using the
              Service, you agree to be bound by these Terms. If you do not agree, do not use the
              Service.
            </p>
          </Section>

          <Section title="2. Eligibility">
            <p>
              The Service is intended for business use by organisations deploying AI in regulated
              environments. You represent that you are at least 18 years of age and have the
              authority to bind your organisation to these Terms. The Developer Sandbox is available
              to individual developers for evaluation purposes.
            </p>
          </Section>

          <Section title="3. Service Description">
            <p>
              Kilp is a deterministic compliance middleware layer that sits between enterprise
              applications and large language models (LLMs). The Service intercepts prompts and
              responses, applies configurable compliance rules, sanitises personally identifiable
              information (PII), and generates audit traces. Kilp does not provide legal, financial,
              or regulatory advice. The Service is a technical compliance enforcement tool — not a
              substitute for qualified professional counsel.
            </p>
          </Section>

          <Section title="4. Account and API Access">
            <ul className="list-disc pl-5 space-y-2">
              <li>You are responsible for maintaining the confidentiality of your API keys and account credentials.</li>
              <li>You must not share, publish, or embed API keys in client-side code or public repositories.</li>
              <li>You are responsible for all activity that occurs under your account or API keys.</li>
              <li>You must notify us immediately at <span className="font-mono text-text-primary">security@kilp.eu</span> if you suspect unauthorised access.</li>
            </ul>
          </Section>

          <Section title="5. Acceptable Use">
            <p>You agree not to:</p>
            <ul className="list-disc pl-5 space-y-2 mt-3">
              <li>Use the Service to circumvent or undermine regulatory compliance obligations</li>
              <li>Attempt to reverse-engineer, decompile, or extract the source code of the Kilp compliance engine</li>
              <li>Use the Service to process data categories prohibited under applicable law (e.g., special category data under Art. 9 GDPR without a lawful basis)</li>
              <li>Exceed your allocated reasoning cycles or attempt to bypass rate limits through automated means</li>
              <li>Resell, sublicense, or redistribute access to the Service without prior written agreement</li>
              <li>Use the Service in any manner that violates applicable EU, EEA, or local laws and regulations</li>
            </ul>
          </Section>

          <Section title="6. Developer Sandbox">
            <p>
              The Developer Sandbox provides a limited allocation of free reasoning cycles for
              evaluation purposes. Sandbox access is provided &quot;as is&quot; with no uptime
              guarantee or SLA. We reserve the right to modify, suspend, or discontinue Sandbox
              access at any time. Sandbox environments are not intended for production workloads
              or processing of real customer data.
            </p>
          </Section>

          <Section title="7. Intellectual Property">
            <p>
              The Service, including its architecture, compliance engine, rule processing logic,
              and audit trail mechanisms, is the proprietary technology of Kilp O&Uuml;. Patent
              pending. All rights not expressly granted in these Terms are reserved. You retain
              ownership of your data, prompts, and configurations. We claim no rights over
              content processed through the Service.
            </p>
          </Section>

          <Section title="8. Data Processing">
            <p>
              Our processing of personal data is governed by our{' '}
              <Link to="/privacy" className="text-text-primary underline underline-offset-2 hover:text-white transition-colors">
                Privacy Policy
              </Link>.
              For customers on Growth, Scale-Up, or Enterprise plans, data processing is further
              governed by a Data Processing Agreement (DPA) executed between the parties in
              accordance with Art. 28 GDPR. Enterprise VPC deployments process data exclusively
              within the customer&apos;s infrastructure.
            </p>
          </Section>

          <Section title="9. Compliance Disclaimer">
            <p>
              Kilp enforces compliance rules as configured by your organisation. While the Service
              is designed to reduce the risk of non-compliant AI outputs, Kilp does not guarantee
              regulatory compliance. You remain solely responsible for:
            </p>
            <ul className="list-disc pl-5 space-y-2 mt-3">
              <li>The accuracy and completeness of your compliance rules</li>
              <li>Ensuring the Service is configured appropriately for your regulatory jurisdiction and use case</li>
              <li>Obtaining independent legal and regulatory advice as required</li>
              <li>Monitoring and reviewing audit trails generated by the Service</li>
            </ul>
          </Section>

          <Section title="10. Service Availability and SLA">
            <p>
              We use commercially reasonable efforts to maintain high availability of the Service.
              Specific uptime commitments and remedies are defined in individual service level
              agreements for Enterprise customers. Scheduled maintenance windows will be
              communicated at least 48 hours in advance.
            </p>
          </Section>

          <Section title="11. Limitation of Liability">
            <p>
              To the maximum extent permitted by applicable law, Kilp O&Uuml; shall not be liable
              for any indirect, incidental, special, consequential, or punitive damages, including
              but not limited to loss of profits, data, or business opportunity, arising from your
              use of or inability to use the Service. Our total aggregate liability shall not exceed
              the amounts paid by you to Kilp in the twelve (12) months preceding the claim.
              Nothing in these Terms excludes liability for fraud, gross negligence, or death or
              personal injury caused by our negligence.
            </p>
          </Section>

          <Section title="12. Indemnification">
            <p>
              You agree to indemnify and hold harmless Kilp O&Uuml;, its officers, employees, and
              agents from any claims, damages, or expenses arising from: (a) your use of the
              Service; (b) your violation of these Terms; (c) your violation of any applicable law
              or regulation; or (d) the content or configuration of compliance rules you deploy
              through the Service.
            </p>
          </Section>

          <Section title="13. Termination">
            <p>
              Either party may terminate this agreement at any time. We may suspend or terminate
              your access immediately if you breach these Terms. Upon termination, your right to
              use the Service ceases. We will provide a reasonable period (minimum 30 days) to
              export your data and audit logs, except in cases of material breach.
            </p>
          </Section>

          <Section title="14. Governing Law and Jurisdiction">
            <p>
              These Terms are governed by the laws of the Republic of Estonia, without regard to
              conflict of law principles. Any disputes arising from or relating to these Terms
              shall be submitted to the exclusive jurisdiction of the courts of Tallinn, Estonia.
              For EU consumers, mandatory consumer protection provisions of your country of
              residence shall apply where required by law.
            </p>
          </Section>

          <Section title="15. Changes to These Terms">
            <p>
              We may update these Terms from time to time. Material changes will be communicated
              via email to registered users at least 30 days before they take effect. Continued
              use of the Service after changes become effective constitutes acceptance of the
              revised Terms.
            </p>
          </Section>

          <Section title="16. Contact">
            <p>
              Kilp O&Uuml;<br />
              Tallinn, Estonia<br />
              <span className="font-mono text-text-primary">legal@kilp.eu</span>
            </p>
          </Section>
        </div>
      </main>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div>
      <h2 className="text-lg font-display font-semibold text-text-primary mb-3">{title}</h2>
      {children}
    </div>
  )
}
