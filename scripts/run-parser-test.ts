import { parseMCQText } from '../src/utils/parser';

const sample = `
=QUESTION GENERATION START=

---

**Question 1.** During a DevSecOps onboarding session at your organization, a senior engineer explains that the team recently transitioned from a traditional DevOps model to a DevSecOps model. A junior developer asks why this shift was necessary, pointing out that the previous model already had a dedicated security review stage before every major release. The senior engineer wants to explain the core philosophical difference between the two models and why the timing of security integration matters in modern software delivery.

How should the senior engineer best explain the fundamental advantage of DevSecOps over traditional DevOps security practices?

A. The senior engineer should explain that DevSecOps removes the need for a dedicated security team entirely, replacing human reviewers with automated tools that run faster and more consistently than manual reviews ever could, which is why the transition was made.

B. The senior engineer should explain that DevSecOps integrates security checks continuously throughout every stage of the pipeline — from code commit to deployment — so that vulnerabilities are caught early when they are cheapest to fix, rather than being discovered late in a manual review gate that slows delivery and misses issues introduced during development.

C. The senior engineer should explain that DevSecOps is primarily valuable because it allows developers to bypass traditional security review gates during urgent releases, using automated scanning results as sufficient proof of security compliance without requiring further human validation.

D. The senior engineer should explain that DevSecOps is important mainly because it satisfies compliance framework requirements such as ISO 27001 and SOC2, and that the pipeline automation is designed primarily to generate audit evidence rather than to actively detect and prevent vulnerabilities during development.

---


**Question 29.** A DevSecOps engineer is asked to design the security architecture for a new machine learning platform that trains models on sensitive healthcare data. The platform uses a Kubernetes cluster on AWS, with training jobs running as pods that access S3 buckets containing patient records. The architecture team proposes using a single S3 bucket for all training data with a bucket policy granting full access to the training pod service account. The engineer must redesign the architecture to align with DevSecOps security principles across infrastructure, secrets management, and compliance.

What architecture should the engineer propose?

A. The engineer should propose encrypting all patient records in the S3 bucket using AWS KMS before uploading them, implementing S3 server-side encryption with a customer-managed key, and adding CloudTrail logging to monitor all S3 access events, since encryption at rest and access logging are the two most critical security controls for protecting sensitive healthcare data in S3 and satisfy HIPAA technical safeguard requirements.

B. The engineer should propose a defense-in-depth architecture that partitions training data into separate S3 buckets by data sensitivity classification, grants each training pod's Kubernetes service account access to only the specific bucket it requires using IRSA (IAM Roles for Service Accounts) with scoped S3 permissions, enforces S3 server-side encryption with KMS and block public access, implements VPC endpoints to prevent S3 traffic from traversing the public internet, scans Terraform IaC configurations for S3 bucket misconfigurations using Checkov in the CI pipeline, and applies OPA Gatekeeper policies to enforce that all training pods use non-privileged service accounts — creating layered controls across network, identity, data, and policy layers.

C. The engineer should propose implementing AWS Macie to continuously monitor the S3 bucket for sensitive data patterns such as PHI identifiers, configuring automated Macie findings to trigger Lambda remediation functions that revoke S3 access from pods exhibiting anomalous data access patterns, since behavioral detection and automated remediation of anomalous S3 access provides a more adaptive security control than static bucket policies that cannot respond to compromised pod identities.

D. The engineer should propose migrating the training data from S3 to an AWS RDS PostgreSQL database with encryption at rest and column-level encryption for PHI fields, since relational database storage of healthcare training data provides stronger access control granularity than S3 bucket policies and enables row-level security policies that restrict each training job to accessing only the patient records relevant to its specific training dataset.

---

**Question 30.** Your organization has just experienced a major security incident: an attacker compromised a developer's laptop, extracted a private SSH key used to access the CI runner, modified the pipeline configuration to skip all security scanning stages, deployed a backdoored container image to production, and then used the container's broad Kubernetes RBAC permissions to access secrets stored in etcd. A post-incident review identifies failures across every layer of the DevSecOps architecture. The CISO asks the team to design a comprehensive remediation that addresses the incident's full attack chain.

What remediation architecture most comprehensively addresses all identified failure points in the attack chain?

A. The organization should remediate the incident by enforcing full disk encryption on all developer laptops to prevent SSH key extraction, implementing mandatory SSH key rotation every thirty days, adding a manual security review stage to the pipeline that must be approved by two security engineers before any deployment, and restricting Kubernetes RBAC to prevent pods from accessing the etcd API directly, since these controls address each stage of the attack chain with a proportionate and operationally feasible control.

B. The organization should implement a comprehensive remediation spanning every compromised layer: replace SSH key authentication for CI runner access with short-lived certificates issued by a certificate authority such as HashiCorp Vault SSH, implement code-signing and pipeline configuration file integrity verification so that any modification to pipeline YAML triggers mandatory security team review and blocks execution until re-approved, enforce immutable pipeline stages where security scanning gates cannot be skipped or overridden without a documented break-glass process, migrate container image deployments to a policy-enforced registry that rejects unsigned or unscanned images, replace broad Kubernetes RBAC with namespace-scoped least-privilege roles for all pod service accounts, store secrets in HashiCorp Vault rather than etcd with dynamic short-lived credentials per pod, and implement runtime threat detection using a tool such as Falco to alert on anomalous container behavior — creating a defense-in-depth architecture that breaks the attack chain at every stage.

C. The organization should remediate the incident by deploying an Endpoint Detection and Response (EDR) solution on all developer laptops to prevent future SSH key extraction, implementing behavioral analytics that detect anomalous pipeline modifications by comparing each pipeline run's stage configuration against a baseline, and deploying a Kubernetes network policy that isolates all pods from inter-namespace communication, since endpoint protection and behavioral detection address the initial access vector and lateral movement stages that enabled the full attack chain.

D. The organization should remediate the incident by migrating the entire CI/CD pipeline to a SaaS-managed platform such as GitHub Actions or GitLab SaaS, since cloud-managed pipeline infrastructure eliminates the self-hosted CI runner attack surface that enabled the initial compromise, and the SaaS provider's security controls for runner isolation, secret management, and pipeline integrity provide enterprise-grade protection that self-hosted infrastructure cannot replicate without significant investment.

---

---

# =ANSWER KEY & EXPLANATIONS=

---

**Question 1**
**Correct Answer: B**
**Question Tag:** DevSecOps Fundamentals — DevOps vs DevSecOps
**Difficulty:** Medium
**Brief Explanation:** DevSecOps integrates security at every stage of the pipeline rather than treating it as a late-stage gate. Option B correctly captures the core principle — continuous, early security integration — and the cost-of-remediation argument that underpins "shift left" philosophy. Option A is incorrect because DevSecOps does not eliminate the security team. Option C misrepresents DevSecOps as a bypass mechanism. Option D incorrectly reduces DevSecOps to compliance evidence generation rather than active vulnerability prevention.

---

**Question 2**
**Correct Answer: B**
**Question Tag:** DevSecOps Fundamentals — Shift Left & Pipeline Security Coverage
**Difficulty:** Medium
**Brief Explanation:** DevSecOps requires security controls at every pipeline stage — commit, build, and post-deployment. Option B correctly proposes SAST at commit, dependency scanning before build, container scanning after build, and monitoring post-deployment, reflecting the full DevSecOps CI/CD pipeline flow. Option A over-indexes on production testing, which catches issues too late. Option C consolidates all scanning into a single DAST stage, losing the multi-layer coverage that DevSecOps requires. Option D places all enforcement at deployment, missing the shift-left principle entirely.

---

**=QUESTION GENERATION COMPLETE=**
`;

try {
  const parsed = parseMCQText(sample);
  console.log(JSON.stringify(parsed, null, 2));
} catch (err:any) {
  console.error('Parser threw error:', err && err.message ? err.message : err);
  process.exit(1);
}
