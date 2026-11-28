export const mockEksFindings = [
  {
    id: 'eks-finding-001', title: 'Kubernetes API endpoint is publicly accessible', severity: 'high', service: 'Amazon EKS',
    resourceType: 'EKS cluster', resourceId: 'cluster', region: 'eu-west-1', status: 'active', firstSeen: '2026-11-23',
    summary: 'The sample cluster API endpoint allows public access from the internet.',
    recommendation: 'Restrict public endpoint access to approved CIDR ranges or use a private endpoint.', ruleId: 'EKS_PUBLIC_ENDPOINT_DEMO',
  },
  {
    id: 'eks-finding-002', title: 'Control plane logging is incomplete', severity: 'medium', service: 'Amazon EKS',
    resourceType: 'EKS cluster', resourceId: 'cluster', region: 'eu-west-1', status: 'active', firstSeen: '2026-11-21',
    summary: 'The demo cluster does not enable all recommended control plane log types.',
    recommendation: 'Enable API, audit, authenticator, controller manager, and scheduler logs.', ruleId: 'EKS_CONTROL_PLANE_LOGGING_DEMO',
  },
  {
    id: 'eks-finding-003', title: 'Cluster uses an outdated Kubernetes version', severity: 'low', service: 'Amazon EKS',
    resourceType: 'EKS cluster', resourceId: 'cluster', region: 'eu-west-1', status: 'active', firstSeen: '2026-11-18',
    summary: 'The sample cluster version is behind the latest supported release.',
    recommendation: 'Plan an upgrade to a currently supported Kubernetes version.', ruleId: 'EKS_VERSION_LIFECYCLE_DEMO',
  },
];
